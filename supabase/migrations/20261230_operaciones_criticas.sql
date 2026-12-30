-- ============================================================================
-- Operaciones críticas: traslado, reestructuración, renuncia y cierre financiero
-- ============================================================================
-- Ejecutar ANTES de publicar el código que la acompaña. Es una sola
-- transacción: si algo no cuadra con lo que hay en la base, se detiene con un
-- mensaje y no cambia nada. Se puede ejecutar más de una vez.
--
--  1. trasladar_vivienda (nueva): todo el traslado en una sola transacción.
--  2. reestructurar_credito: fallaba siempre (fuentes_pago.updated_at no
--     existe) y, corregido solo eso, habría descontado dos veces lo ya pagado.
--     Ahora lo pagado antes de reestructurar se guarda en
--     creditos_constructora.abonado_previo y no cuenta para el plan nuevo.
--  3. registrar_renuncia_completa: no reconocía el subsidio de la caja de
--     compensación (buscaba un nombre que no existe en el catálogo).
--  4. rebalancear_plan_financiero: quitar una fuente fallaba siempre (la tabla
--     cuotas_credito_constructora no existe).
--  5. saldo_pendiente de la negociación: deja de sumar las fuentes retiradas.
--     En las renuncias se conserva como estaba, porque ahí todas quedan
--     inactivas y el expediente muestra el saldo al momento del cierre.
--
-- Las funciones 3, 4 y 5 se modifican sobre la versión que tenga la base, sin
-- reescribirlas, para no pisar cambios que no estén en este repositorio.
-- ============================================================================

BEGIN;

-- ── Fuentes cuyo dinero lo gira un tercero (banco, gobierno o caja) ─────────
CREATE OR REPLACE FUNCTION public.es_desembolso_externo(p_tipo text, p_tipo_fuente_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SET search_path = public
AS $$
  SELECT COALESCE(p_tipo IN (
           'Crédito Hipotecario', 'Subsidio Mi Casa Ya',
           'Subsidio Caja Compensación', 'Subsidio Caja de Compensación',
           'Caja de Compensación'
         ), false)
      OR EXISTS (
           SELECT 1 FROM tipos_fuentes_pago t
           WHERE t.id = p_tipo_fuente_id
             AND (COALESCE(t.es_subsidio, false)
                  OR t.codigo IN ('credito_hipotecario', 'subsidio_mi_casa_ya',
                                  'subsidio_caja_compensacion'))
         );
$$;

REVOKE ALL ON FUNCTION public.es_desembolso_externo(text, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.es_desembolso_externo(text, uuid) TO authenticated;

-- ── 1. Traslado de vivienda ─────────────────────────────────────────────────
-- Payload (jsonb):
--   { negociacion_origen_id, vivienda_destino_id, motivo, autorizado_por,
--     fuentes: [ mismo formato que crear_negociacion_completa ] }
-- El valor de la vivienda se toma de la base: gastos notariales y recargo de
-- esquina los suma el trigger calcular_valor_total_pagar.
-- Devuelve { negociacion_nueva_id, vivienda_origen_id, abonos_trasladados,
--            monto_trasladado, valor_anterior, valor_nuevo }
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

  IF v_viv_origen.estado IN ('Entregada', 'Propietario') THEN
    RAISE EXCEPTION 'La vivienda actual ya fue entregada o escriturada: no se puede trasladar.';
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
    SELECT 1 FROM pagos_excedentes WHERE negociacion_id = v_origen_id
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

COMMENT ON FUNCTION public.trasladar_vivienda(jsonb) IS
  'Traslada un cliente a otra vivienda de forma atómica: nueva negociación, fuentes, crédito, abonos y viviendas.';

-- ── 2. Reestructuración del crédito ─────────────────────────────────────────
ALTER TABLE public.creditos_constructora
  ADD COLUMN IF NOT EXISTS abonado_previo numeric NOT NULL DEFAULT 0;

COMMENT ON COLUMN public.creditos_constructora.abonado_previo IS
  'Lo recibido antes de la última reestructuración. El plan vigente arranca del saldo, así que esos pagos no cubren sus cuotas.';

CREATE OR REPLACE FUNCTION public.reestructurar_credito(p_payload jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_fuente_pago_id uuid    := (p_payload->>'fuente_pago_id')::uuid;
  v_capital        numeric := (p_payload->>'capital_pendiente')::numeric;
  v_monto_total    numeric := (p_payload->>'nuevo_monto_total')::numeric;
  v_num_cuotas     int     := (p_payload->>'nuevas_num_cuotas')::int;
  v_nueva_version  int     := (p_payload->>'nueva_version')::int;
  v_fuente         fuentes_pago%ROWTYPE;
  v_credito        creditos_constructora%ROWTYPE;
  v_estado_neg     text;
  v_negociacion_id uuid;
  v_recibido       numeric;
  v_filas          int;
BEGIN
  IF auth.uid() IS NULL OR auth.jwt()->>'user_rol' IS DISTINCT FROM 'Administrador' THEN
    RAISE EXCEPTION 'Solo un administrador puede reestructurar un crédito.';
  END IF;
  IF COALESCE(v_capital, 0) <= 0 OR COALESCE(v_monto_total, 0) < v_capital THEN
    RAISE EXCEPTION 'El saldo y el total del nuevo plan no son válidos.';
  END IF;

  -- Mismo orden de bloqueo que registrar_abono: negociación y luego fuente
  SELECT negociacion_id INTO v_negociacion_id FROM fuentes_pago WHERE id = v_fuente_pago_id;
  SELECT estado INTO v_estado_neg FROM negociaciones WHERE id = v_negociacion_id FOR UPDATE;
  SELECT * INTO v_fuente FROM fuentes_pago WHERE id = v_fuente_pago_id FOR UPDATE;
  SELECT * INTO v_credito FROM creditos_constructora
  WHERE id = (p_payload->>'credito_id')::uuid AND fuente_pago_id = v_fuente_pago_id
  FOR UPDATE;

  IF v_fuente.id IS NULL OR v_credito.id IS NULL THEN
    RAISE EXCEPTION 'No se encontró el crédito de esta fuente de pago.';
  END IF;
  IF v_estado_neg <> 'Activa' OR v_fuente.estado <> 'Activa' THEN
    RAISE EXCEPTION 'Solo se puede reestructurar un crédito activo.';
  END IF;

  v_recibido := COALESCE(v_fuente.monto_recibido, 0);

  -- El saldo se calculó en pantalla: si algo cambió mientras tanto, ya no sirve
  IF v_nueva_version IS DISTINCT FROM v_credito.version_actual + 1
     OR abs(COALESCE((p_payload->>'monto_recibido')::numeric, v_recibido) - v_recibido) >= 1 THEN
    RAISE EXCEPTION 'El crédito cambió mientras lo editabas (un pago u otra reestructuración). Recarga la página y vuelve a intentarlo.';
  END IF;

  DELETE FROM cuotas_credito WHERE fuente_pago_id = v_fuente_pago_id;

  UPDATE creditos_constructora
  SET capital        = v_capital,
      tasa_mensual   = (p_payload->>'nueva_tasa_mensual')::numeric,
      num_cuotas     = v_num_cuotas,
      valor_cuota    = (p_payload->>'nuevo_valor_cuota')::numeric,
      interes_total  = (p_payload->>'nuevo_interes_total')::numeric,
      monto_total    = v_monto_total,
      version_actual = v_nueva_version,
      abonado_previo = v_recibido
  WHERE id = v_credito.id;

  -- La deuda total pasa a ser lo ya pagado más el plan nuevo.
  -- capital_para_cierre no cambia: el cierre financiero sigue cuadrando.
  UPDATE fuentes_pago
  SET monto_aprobado = v_recibido + v_monto_total, fecha_actualizacion = now()
  WHERE id = v_fuente_pago_id;

  INSERT INTO cuotas_credito (
    fuente_pago_id, numero_cuota, fecha_vencimiento, valor_cuota, version_plan
  )
  SELECT v_fuente_pago_id, (c->>'numero_cuota')::int,
         (c->>'fecha_vencimiento')::date, (c->>'valor_cuota')::numeric, v_nueva_version
  FROM jsonb_array_elements(COALESCE(p_payload->'cuotas', '[]'::jsonb)) c;
  GET DIAGNOSTICS v_filas = ROW_COUNT;
  IF v_filas IS DISTINCT FROM v_num_cuotas THEN
    RAISE EXCEPTION 'El plan de cuotas está incompleto.';
  END IF;

  INSERT INTO audit_log (
    tabla, accion, registro_id, datos_anteriores, datos_nuevos, metadata,
    modulo, usuario_id, usuario_email
  ) VALUES (
    'creditos_constructora', 'UPDATE', v_credito.id,
    to_jsonb(v_credito) || jsonb_build_object(
      'monto_aprobado', v_fuente.monto_aprobado,
      'capital_para_cierre', v_fuente.capital_para_cierre
    ),
    jsonb_build_object(
      'capital_pendiente',  v_capital,
      'nuevo_monto_total',  v_monto_total,
      'abonado_previo',     v_recibido,
      'nueva_version',      v_nueva_version,
      'nueva_tasa_mensual', (p_payload->>'nueva_tasa_mensual')::numeric,
      'nuevas_num_cuotas',  v_num_cuotas,
      'fuente_pago_id',     v_fuente_pago_id
    ),
    jsonb_build_object(
      'motivo', COALESCE(NULLIF(trim(p_payload->>'motivo'), ''), 'Reestructuración de crédito'),
      'notas', NULLIF(trim(p_payload->>'notas'), ''),
      'accion_tipo', 'reestructuracion_credito'
    ),
    'clientes', auth.uid(), COALESCE(auth.email(), 'sistema@ryrconstrucciones.com')
  );

  RETURN jsonb_build_object('success', true, 'nueva_version', v_nueva_version);

EXCEPTION WHEN OTHERS THEN
  RETURN jsonb_build_object('success', false, 'error', SQLERRM);
END;
$$;

REVOKE ALL ON FUNCTION public.reestructurar_credito(jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.reestructurar_credito(jsonb) TO authenticated;

-- Único cambio frente a la vista anterior: los pagos previos a la
-- reestructuración no cubren cuotas del plan vigente.
CREATE OR REPLACE VIEW public.vista_estado_periodos_credito AS
WITH cuotas_vigentes AS (
  SELECT cc.id, cc.fuente_pago_id, cc.numero_cuota, cc.fecha_vencimiento,
         cc.valor_cuota, cc.version_plan, cc.notas, cc.created_at, cc.updated_at,
         cr.tasa_mora_diaria, cr.abonado_previo,
         COALESCE(SUM(cc.valor_cuota) OVER (
           PARTITION BY cc.fuente_pago_id ORDER BY cc.numero_cuota
           ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING
         ), 0) AS capital_sumado_previo
  FROM cuotas_credito cc
  JOIN creditos_constructora cr ON cr.fuente_pago_id = cc.fuente_pago_id
  WHERE cc.version_plan = cr.version_actual
), capital_por_fuente AS (
  SELECT fuente_pago_id,
         COALESCE(SUM(monto - COALESCE(mora_incluida, 0)), 0) AS capital_total
  FROM abonos_historial
  WHERE estado = 'Activo'
  GROUP BY fuente_pago_id
), aplicado AS (
  SELECT cv.*,
         COALESCE(cpf.capital_total, 0) AS capital_total,
         GREATEST(0, LEAST(
           cv.valor_cuota,
           COALESCE(cpf.capital_total, 0) - cv.abonado_previo - cv.capital_sumado_previo
         )) AS capital_aplicado
  FROM cuotas_vigentes cv
  LEFT JOIN capital_por_fuente cpf ON cpf.fuente_pago_id = cv.fuente_pago_id
), periodos_cal AS (
  SELECT a.*, GREATEST(0, a.valor_cuota - a.capital_aplicado) AS deficit
  FROM aplicado a
), primera_con_deficit AS (
  SELECT fuente_pago_id, MIN(numero_cuota) AS primer_numero
  FROM periodos_cal WHERE deficit > 0 GROUP BY fuente_pago_id
)
SELECT p.id, p.fuente_pago_id, p.numero_cuota, p.fecha_vencimiento,
       p.valor_cuota, p.version_plan, p.notas, p.created_at, p.updated_at,
       p.capital_total, p.capital_aplicado, p.deficit,
       CASE
         WHEN p.capital_aplicado >= p.valor_cuota THEN 'Cubierto'
         WHEN p.fecha_vencimiento < CURRENT_DATE THEN 'Atrasado'
         WHEN p.numero_cuota = pcd.primer_numero THEN 'En curso'
         ELSE 'Futuro'
       END AS estado_periodo,
       CASE
         WHEN p.deficit > 0 AND p.fecha_vencimiento < CURRENT_DATE
         THEN CURRENT_DATE - p.fecha_vencimiento ELSE 0
       END AS dias_atraso,
       CASE
         WHEN p.deficit > 0 AND p.fecha_vencimiento < CURRENT_DATE
         THEN ROUND(p.deficit * COALESCE(p.tasa_mora_diaria, 0.001)
                    * (CURRENT_DATE - p.fecha_vencimiento))::bigint
         ELSE 0::bigint
       END AS mora_sugerida
FROM periodos_cal p
LEFT JOIN primera_con_deficit pcd ON pcd.fuente_pago_id = p.fuente_pago_id;

REVOKE ALL ON public.vista_estado_periodos_credito FROM anon, PUBLIC;

-- ── 3, 4 y 5. Cambios puntuales sobre las funciones que ya existen ──────────
DO $migracion$
DECLARE
  r       record;
  v_def   text;
  v_nueva text;
BEGIN
  FOR r IN
    SELECT * FROM (VALUES
      ('registrar_renuncia_completa', 'es_desembolso_externo',
       'tipo\s+IN\s*\(\s*''Crédito Hipotecario''[^)]*\)',
       'public.es_desembolso_externo(tipo, tipo_fuente_id)'),
      ('rebalancear_plan_financiero', 'sin plan de cuotas que cancelar',
       'UPDATE\s+cuotas_credito_constructora\s[^;]*;',
       '-- sin plan de cuotas que cancelar: queda con la fuente inactiva'),
      ('update_negociaciones_totales', 'negociaciones.estado = ''Cerrada por Renuncia''',
       'WHERE\s+fp\.negociacion_id\s*=\s*v_negociacion_id',
       'WHERE fp.negociacion_id = v_negociacion_id
        AND (fp.estado = ''Activa'' OR negociaciones.estado = ''Cerrada por Renuncia'')'),
      ('calcular_valor_total_pagar', 'NEW.estado = ''Cerrada por Renuncia''',
       'WHERE\s+fp\.negociacion_id\s*=\s*NEW\.id',
       'WHERE fp.negociacion_id = NEW.id
      AND (fp.estado = ''Activa'' OR NEW.estado = ''Cerrada por Renuncia'')')
    ) AS t(funcion, ya_aplicado, patron, reemplazo)
  LOOP
    BEGIN
      SELECT pg_get_functiondef(p.oid) INTO STRICT v_def
      FROM pg_proc p
      WHERE p.pronamespace = 'public'::regnamespace AND p.proname = r.funcion;
    EXCEPTION WHEN NO_DATA_FOUND OR TOO_MANY_ROWS THEN
      RAISE EXCEPTION 'Se esperaba una sola función %. No se cambió nada.', r.funcion;
    END;

    CONTINUE WHEN position(r.ya_aplicado IN v_def) > 0;

    IF regexp_count(v_def, r.patron) <> 1 THEN
      RAISE EXCEPTION 'La función % no tiene la forma esperada. No se cambió nada.', r.funcion;
    END IF;

    v_nueva := regexp_replace(v_def, r.patron, r.reemplazo);
    EXECUTE v_nueva;
  END LOOP;
END
$migracion$;

-- Negociaciones activas cuyo saldo incluía fuentes ya retiradas
UPDATE public.negociaciones n
SET saldo_pendiente = s.saldo
FROM (
  SELECT negociacion_id,
         COALESCE(SUM(saldo_pendiente) FILTER (WHERE estado = 'Activa'), 0) AS saldo
  FROM public.fuentes_pago
  GROUP BY negociacion_id
  HAVING bool_or(estado <> 'Activa')
) s
WHERE s.negociacion_id = n.id
  AND n.estado IN ('Activa', 'Suspendida')
  AND n.saldo_pendiente IS DISTINCT FROM s.saldo;

COMMIT;

-- ── Comprobación: todas las filas deben decir true ──────────────────────────
SELECT 'traslado: función creada' AS control,
       to_regprocedure('public.trasladar_vivienda(jsonb)') IS NOT NULL AS ok
UNION ALL SELECT 'traslado: sin acceso anónimo',
       NOT has_function_privilege('anon', 'public.trasladar_vivienda(jsonb)', 'EXECUTE')
UNION ALL SELECT 'reestructurar: columna abonado_previo',
       EXISTS (SELECT 1 FROM information_schema.columns
               WHERE table_schema = 'public' AND table_name = 'creditos_constructora'
                 AND column_name = 'abonado_previo')
UNION ALL SELECT 'reestructurar: sin acceso anónimo',
       NOT has_function_privilege('anon', 'public.reestructurar_credito(jsonb)', 'EXECUTE')
       AND NOT has_table_privilege('anon', 'public.vista_estado_periodos_credito', 'SELECT')
UNION ALL SELECT 'renuncia: reconoce el subsidio de la caja',
       pg_get_functiondef('public.registrar_renuncia_completa'::regproc) LIKE '%es_desembolso_externo%'
       AND public.es_desembolso_externo('Subsidio Caja Compensación', NULL)
UNION ALL SELECT 'cierre financiero: sin la tabla inexistente',
       pg_get_functiondef('public.rebalancear_plan_financiero'::regproc) NOT LIKE '%UPDATE cuotas_credito_constructora%'
UNION ALL SELECT 'saldo: solo fuentes activas',
       pg_get_functiondef('public.update_negociaciones_totales'::regproc) LIKE '%Cerrada por Renuncia%'
       AND pg_get_functiondef('public.calcular_valor_total_pagar'::regproc) LIKE '%Cerrada por Renuncia%';
