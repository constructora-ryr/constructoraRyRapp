-- ============================================================================
-- Traslado: no se permite si la casa actual ya fue entregada o escriturada
-- ============================================================================
-- Ejecutar después de 20261230_vivienda_fecha_acta_entrega.sql. Es una sola
-- transacción, se puede ejecutar más de una vez y no modifica datos.
--
-- Es la misma función de 20261230_operaciones_criticas.sql, con el ajuste que le
-- hizo 20261230_abonos_estado_y_permisos.sql (un excedente anulado no bloquea).
-- Solo cambia la revisión de la vivienda actual (fecha_acta_entrega y
-- escriturada).
-- ============================================================================

BEGIN;

DO $previo$
BEGIN
  IF to_regprocedure('public.trasladar_vivienda(jsonb)') IS NULL OR (
    SELECT count(*) FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'viviendas'
      AND column_name IN ('escriturada', 'fecha_acta_entrega')
  ) <> 2 THEN
    RAISE EXCEPTION 'Faltan migraciones anteriores (20261230_*). No se cambió nada.';
  END IF;
END
$previo$;

CREATE OR REPLACE FUNCTION public.trasladar_vivienda(p_payload jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_origen_id    uuid := (p_payload->>'negociacion_origen_id')::uuid;
  v_destino_id   uuid := (p_payload->>'vivienda_destino_id')::uuid;
  v_motivo       text := NULLIF(trim(p_payload->>'motivo'), '');
  v_autorizado   text := NULLIF(trim(p_payload->>'autorizado_por'), '');
  v_origen       negociaciones%ROWTYPE;
  v_nueva        negociaciones%ROWTYPE;
  v_viv_origen   viviendas%ROWTYPE;
  v_viv_destino  viviendas%ROWTYPE;
  v_estado_cli   text;
  v_fuente       jsonb;
  v_credito      jsonb;
  v_fuente_id    uuid;
  v_codigo       text;
  v_previa       record;
  v_cubierto     numeric;
  v_movidos      int := 0;
  v_monto_movido numeric := 0;
  v_filas        int;
BEGIN
  IF NOT tiene_permiso(auth.uid(), 'negociaciones', 'trasladar') THEN
    RAISE EXCEPTION 'No tienes permiso para trasladar viviendas.'
      USING ERRCODE = '42501';
  END IF;

  IF v_origen_id IS NULL OR v_destino_id IS NULL THEN
    RAISE EXCEPTION 'Faltan la negociación o la vivienda de destino.';
  END IF;
  IF v_motivo IS NULL OR v_autorizado IS NULL THEN
    RAISE EXCEPTION 'El motivo y quién autoriza el traslado son obligatorios.';
  END IF;

  -- ── Origen (bloqueado hasta terminar) ──────────────────────────────
  SELECT * INTO v_origen FROM negociaciones WHERE id = v_origen_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'La negociación no existe.';
  END IF;
  IF v_origen.estado <> 'Activa' THEN
    RAISE EXCEPTION 'Solo se puede trasladar una negociación activa (estado: %).', v_origen.estado;
  END IF;
  IF v_origen.vivienda_id = v_destino_id THEN
    RAISE EXCEPTION 'La vivienda de destino es la misma que ya tiene el cliente.';
  END IF;

  -- En orden de id: dos traslados cruzados no se bloquean entre sí
  PERFORM 1 FROM viviendas
  WHERE id IN (v_origen.vivienda_id, v_destino_id)
  ORDER BY id FOR UPDATE;
  SELECT * INTO v_viv_origen  FROM viviendas WHERE id = v_origen.vivienda_id;
  SELECT * INTO v_viv_destino FROM viviendas WHERE id = v_destino_id;

  IF v_viv_origen.fecha_acta_entrega IS NOT NULL THEN
    RAISE EXCEPTION 'La vivienda actual ya fue entregada al cliente: no se puede trasladar.';
  END IF;
  -- escriturada NULL (por confirmar) no bloquea
  IF v_viv_origen.estado IN ('Entregada', 'Propietario') OR v_viv_origen.escriturada IS TRUE THEN
    RAISE EXCEPTION 'La vivienda actual ya está escriturada o pagada: no se puede trasladar.';
  END IF;

  SELECT estado INTO v_estado_cli FROM clientes WHERE id = v_origen.cliente_id FOR UPDATE;
  IF v_estado_cli IN ('En Proceso de Renuncia', 'Renunció') THEN
    RAISE EXCEPTION 'El cliente está en estado "%" y no se puede trasladar.', v_estado_cli;
  END IF;

  IF EXISTS (
    SELECT 1 FROM documentos_cliente
    WHERE cliente_id = v_origen.cliente_id AND tipo_documento = 'escritura_vivienda'
  ) THEN
    RAISE EXCEPTION 'El cliente ya tiene una escritura registrada: no se puede trasladar.';
  END IF;

  -- ── Destino ────────────────────────────────────────────────────────
  IF v_viv_destino.id IS NULL THEN
    RAISE EXCEPTION 'La vivienda de destino no existe.';
  END IF;
  IF v_viv_destino.estado <> 'Disponible' OR EXISTS (
    SELECT 1 FROM negociaciones WHERE vivienda_id = v_destino_id AND estado = 'Activa'
  ) THEN
    RAISE EXCEPTION 'La vivienda de destino ya no está disponible. Elige otra.';
  END IF;

  -- ── Dinero de la negociación actual ────────────────────────────────
  PERFORM 1 FROM fuentes_pago WHERE negociacion_id = v_origen_id FOR UPDATE;

  SELECT f.tipo, f.monto_recibido INTO v_previa
  FROM fuentes_pago f
  WHERE f.negociacion_id = v_origen_id
    AND COALESCE(f.monto_recibido, 0) > 0
    AND es_desembolso_externo(f.tipo, f.tipo_fuente_id)
  LIMIT 1;
  IF FOUND THEN
    RAISE EXCEPTION 'La fuente "%" ya tiene un desembolso: no se puede trasladar.', v_previa.tipo;
  END IF;

  -- Un excedente devuelto o por devolver no puede viajar como si fuera abono
  IF v_origen.excedente_devolucion_estado = 'procesada' OR EXISTS (
    SELECT 1 FROM pagos_excedentes WHERE negociacion_id = v_origen_id AND estado <> 'anulado'
  ) OR EXISTS (
    SELECT 1
    FROM fuentes_pago f
    JOIN abonos_historial a ON a.fuente_pago_id = f.id AND a.estado = 'Activo'
    WHERE f.negociacion_id = v_origen_id
    GROUP BY f.id, f.monto_recibido
    HAVING abs(SUM(a.monto - COALESCE(a.mora_incluida, 0)) - COALESCE(f.monto_recibido, 0)) >= 1
  ) THEN
    RAISE EXCEPTION 'Esta negociación tiene pagos por encima de lo pactado o una devolución de excedente. El traslado automático no puede repartir ese dinero: revísalo antes.';
  END IF;

  -- ── Nueva negociación ──────────────────────────────────────────────
  INSERT INTO negociaciones (
    cliente_id, vivienda_id, valor_negociado, descuento_aplicado, estado,
    negociacion_origen_id, motivo_traslado, autorizado_por, fecha_traslado
  ) VALUES (
    v_origen.cliente_id, v_destino_id, v_viv_destino.valor_base, 0, 'Activa',
    v_origen_id, v_motivo, v_autorizado, now()
  )
  RETURNING * INTO v_nueva;

  FOR v_fuente IN
    SELECT * FROM jsonb_array_elements(COALESCE(p_payload->'fuentes', '[]'::jsonb))
  LOOP
    IF EXISTS (
      SELECT 1 FROM fuentes_pago
      WHERE negociacion_id = v_nueva.id AND lower(tipo) = lower(v_fuente->>'tipo')
    ) THEN
      RAISE EXCEPTION 'La fuente "%" está repetida.', v_fuente->>'tipo';
    END IF;

    v_credito := v_fuente->'credito';
    IF jsonb_typeof(v_credito) IS DISTINCT FROM 'object' THEN
      v_credito := NULL;
    END IF;

    SELECT t.codigo INTO v_codigo
    FROM tipos_fuentes_pago t WHERE t.nombre = v_fuente->>'tipo' LIMIT 1;
    IF v_codigo = 'credito_constructora' AND v_credito IS NULL THEN
      RAISE EXCEPTION 'Completa los datos del crédito con la constructora: tasa, cuotas y fecha de inicio.';
    END IF;

    INSERT INTO fuentes_pago (
      negociacion_id, tipo, tipo_fuente_id, monto_aprobado, capital_para_cierre,
      entidad, entidad_financiera_id, numero_referencia,
      permite_multiples_abonos, estado, estado_fuente
    ) VALUES (
      v_nueva.id,
      v_fuente->>'tipo',
      (SELECT t.id FROM tipos_fuentes_pago t WHERE t.nombre = v_fuente->>'tipo' LIMIT 1),
      -- Crédito: lo aprobado es la deuda con intereses; al cierre cuenta el capital
      COALESCE((v_credito->>'monto_total')::numeric, (v_fuente->>'monto_aprobado')::numeric),
      COALESCE((v_credito->>'capital')::numeric, (v_fuente->>'capital_para_cierre')::numeric),
      NULLIF(v_fuente->>'entidad', ''),
      COALESCE(
        NULLIF(v_fuente->>'entidad_financiera_id', '')::uuid,
        (SELECT e.id FROM entidades_financieras e
         WHERE e.nombre = v_fuente->>'entidad' AND e.activo LIMIT 1)
      ),
      NULLIF(v_fuente->>'numero_referencia', ''),
      COALESCE((v_fuente->>'permite_multiples_abonos')::boolean, false),
      'Activa', 'activa'
    )
    RETURNING id INTO v_fuente_id;

    CONTINUE WHEN v_credito IS NULL;

    INSERT INTO creditos_constructora (
      fuente_pago_id, capital, tasa_mensual, num_cuotas, fecha_inicio,
      valor_cuota, interes_total, monto_total, tasa_mora_diaria
    ) VALUES (
      v_fuente_id,
      (v_credito->>'capital')::numeric,
      (v_credito->>'tasa_mensual')::numeric,
      (v_credito->>'num_cuotas')::int,
      (v_credito->>'fecha_inicio')::date,
      (v_credito->>'valor_cuota')::numeric,
      (v_credito->>'interes_total')::numeric,
      (v_credito->>'monto_total')::numeric,
      COALESCE((v_credito->>'tasa_mora_diaria')::numeric, 0.001)
    );

    INSERT INTO cuotas_credito (
      fuente_pago_id, numero_cuota, fecha_vencimiento, valor_cuota, version_plan
    )
    SELECT v_fuente_id, (c->>'numero_cuota')::int,
           (c->>'fecha_vencimiento')::date, (c->>'valor_cuota')::numeric, 1
    FROM jsonb_array_elements(COALESCE(v_credito->'cuotas', '[]'::jsonb)) c;
    GET DIAGNOSTICS v_filas = ROW_COUNT;
    IF v_filas <> (v_credito->>'num_cuotas')::int THEN
      RAISE EXCEPTION 'El plan de cuotas del crédito está incompleto.';
    END IF;
  END LOOP;

  SELECT COALESCE(SUM(COALESCE(capital_para_cierre, monto_aprobado)), 0) INTO v_cubierto
  FROM fuentes_pago WHERE negociacion_id = v_nueva.id;
  IF v_nueva.valor_total_pagar - v_cubierto >= 1 THEN
    RAISE EXCEPTION 'Las fuentes de pago suman % y la vivienda cuesta %. Ajusta los montos.',
      translate(to_char(v_cubierto, 'FM$999,999,999,999'), ',', '.'), translate(to_char(v_nueva.valor_total_pagar, 'FM$999,999,999,999'), ',', '.');
  END IF;

  -- ── Abonos: pasan a la fuente del mismo tipo ───────────────────────
  FOR v_previa IN
    SELECT f.tipo, SUM(f.monto_recibido) AS recibido
    FROM fuentes_pago f
    WHERE f.negociacion_id = v_origen_id AND COALESCE(f.monto_recibido, 0) > 0
    GROUP BY f.tipo
  LOOP
    SELECT f.id, COALESCE(f.capital_para_cierre, f.monto_aprobado)
    INTO v_fuente_id, v_cubierto
    FROM fuentes_pago f
    WHERE f.negociacion_id = v_nueva.id AND lower(f.tipo) = lower(v_previa.tipo);

    IF NOT FOUND THEN
      RAISE EXCEPTION 'La fuente "%" ya tiene pagos y debe incluirse en la nueva negociación.', v_previa.tipo;
    END IF;
    IF v_cubierto < v_previa.recibido THEN
      RAISE EXCEPTION 'La fuente "%" debe ser de al menos % (lo ya pagado).',
        v_previa.tipo, translate(to_char(v_previa.recibido, 'FM$999,999,999,999'), ',', '.');
    END IF;

    UPDATE abonos_historial a
    SET negociacion_id = v_nueva.id,
        fuente_pago_id = v_fuente_id,
        trasladado_desde_negociacion_id = v_origen_id
    FROM fuentes_pago f
    WHERE f.id = a.fuente_pago_id
      AND f.negociacion_id = v_origen_id
      AND f.tipo = v_previa.tipo
      AND a.estado = 'Activo';
    GET DIAGNOSTICS v_filas = ROW_COUNT;

    v_movidos := v_movidos + v_filas;
    v_monto_movido := v_monto_movido + v_previa.recibido;
  END LOOP;

  -- El trigger de abonos solo actualiza la fuente que recibe: la que los tenía
  -- se pone en cero aquí (y así puede inactivarse)
  UPDATE fuentes_pago
  SET monto_recibido = 0, mora_total_recibida = 0
  WHERE negociacion_id = v_origen_id
    AND (COALESCE(monto_recibido, 0) <> 0 OR mora_total_recibida <> 0);

  -- Control final: la nueva negociación tiene que haber recibido todo
  SELECT COALESCE(SUM(monto_recibido), 0) INTO v_cubierto
  FROM fuentes_pago WHERE negociacion_id = v_nueva.id;
  IF abs(v_cubierto - v_monto_movido) >= 1 THEN
    RAISE EXCEPTION 'Los pagos trasladados (%) no coinciden con los recibidos (%). No se hizo ningún cambio.',
      translate(to_char(v_cubierto, 'FM$999,999,999,999'), ',', '.'), translate(to_char(v_monto_movido, 'FM$999,999,999,999'), ',', '.');
  END IF;

  -- ── Cierre de la negociación anterior y viviendas ──────────────────
  UPDATE negociaciones
  SET estado = 'Cerrada por Traslado',
      traslado_destino_id = v_nueva.id,
      motivo_traslado = v_motivo,
      autorizado_por = v_autorizado,
      fecha_traslado = now()
  WHERE id = v_origen_id;

  UPDATE fuentes_pago
  SET estado = 'Inactiva', estado_fuente = 'inactiva',
      razon_inactivacion = 'Traslado de vivienda', fecha_inactivacion = now()
  WHERE negociacion_id = v_origen_id AND estado = 'Activa';

  UPDATE viviendas
  SET estado = 'Disponible', cliente_id = NULL, negociacion_id = NULL, fecha_asignacion = NULL
  WHERE id = v_origen.vivienda_id;

  UPDATE viviendas
  SET estado = 'Asignada', cliente_id = v_origen.cliente_id,
      negociacion_id = v_nueva.id, fecha_asignacion = now()
  WHERE id = v_destino_id;

  RETURN jsonb_build_object(
    'negociacion_nueva_id', v_nueva.id,
    'vivienda_origen_id',   v_origen.vivienda_id,
    'abonos_trasladados',   v_movidos,
    'monto_trasladado',     v_monto_movido,
    'valor_anterior',       v_origen.valor_total_pagar,
    'valor_nuevo',          v_nueva.valor_total_pagar
  );
END;
$$;

REVOKE ALL ON FUNCTION public.trasladar_vivienda(jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.trasladar_vivienda(jsonb) TO authenticated;

COMMIT;

-- ── Comprobación: las tres filas deben decir true ───────────────────────────
SELECT 'traslado: bloquea casas entregadas y escrituradas' AS control,
       pg_get_functiondef('public.trasladar_vivienda(jsonb)'::regprocedure) LIKE '%v_viv_origen.fecha_acta_entrega IS NOT NULL%'
       AND pg_get_functiondef('public.trasladar_vivienda(jsonb)'::regprocedure) LIKE '%v_viv_origen.escriturada IS TRUE%' AS ok
UNION ALL SELECT 'traslado: un excedente anulado no bloquea',
       pg_get_functiondef('public.trasladar_vivienda(jsonb)'::regprocedure) LIKE '%estado <> ''anulado''%'
UNION ALL SELECT 'traslado: sin acceso anónimo',
       NOT has_function_privilege('anon', 'public.trasladar_vivienda(jsonb)', 'EXECUTE')
       AND has_function_privilege('authenticated', 'public.trasladar_vivienda(jsonb)', 'EXECUTE');
