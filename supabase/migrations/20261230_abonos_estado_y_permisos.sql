-- ============================================================================
-- Anular/editar abonos, permisos en renuncia y cierre financiero, y fechas
-- ============================================================================
-- Ejecutar ANTES de publicar el código que la acompaña, y después de
-- 20261230_operaciones_criticas.sql. Es una sola transacción: si algo no
-- cuadra con lo que hay en la base, se detiene y no cambia nada. Se puede
-- ejecutar más de una vez.
--
--  1. Al anular un abono o cambiar su monto, en la misma operación:
--     - la negociación pasa a 'Completada' o vuelve a 'Activa' según su saldo;
--     - el excedente por devolver se recalcula, o se anula si ya no existe;
--     - si ese excedente ya se devolvió al cliente, el cambio se rechaza.
--  2. Si una negociación pagada vuelve a 'Activa', la casa escriturada conserva
--     su estado: antes quedaba como 'Asignada'.
--  3. registrar_renuncia_completa y rebalancear_plan_financiero comprueban el
--     permiso (negociaciones.renunciar / negociaciones.ajustar) y toman el
--     usuario de la sesión, no de lo que envíe la pantalla.
--  4. reestructurar_credito guarda la fecha de inicio del plan nuevo.
-- ============================================================================

BEGIN;

-- ── 1. Excedentes anulados y sincronización tras cambiar un abono ───────────
ALTER TABLE public.pagos_excedentes DROP CONSTRAINT IF EXISTS pagos_excedentes_estado_check;
ALTER TABLE public.pagos_excedentes ADD CONSTRAINT pagos_excedentes_estado_check
  CHECK (estado IN ('pendiente', 'procesado', 'anulado'));

CREATE OR REPLACE FUNCTION public.sincronizar_tras_cambio_abono()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_neg       negociaciones%ROWTYPE;
  v_excedente numeric;
  v_devuelto  numeric;
  v_resta     numeric;
  v_parte     numeric;
  v_hay_filas boolean;
  p           record;
BEGIN
  SELECT * INTO v_neg FROM negociaciones WHERE id = NEW.negociacion_id FOR UPDATE;

  -- ── Excedente: lo pagado por encima de lo pactado en esta fuente ───
  SELECT count(*) > 0,
         COALESCE(SUM(e.monto_excedente) FILTER (WHERE e.estado = 'procesado'), 0)
  INTO v_hay_filas, v_devuelto
  FROM pagos_excedentes e
  JOIN abonos_historial a ON a.id = e.abono_id
  WHERE a.fuente_pago_id = NEW.fuente_pago_id;

  IF v_hay_filas THEN
    SELECT GREATEST(0, COALESCE(SUM(a.monto - COALESCE(a.mora_incluida, 0)), 0) - f.monto_aprobado)
    INTO v_excedente
    FROM fuentes_pago f
    LEFT JOIN abonos_historial a ON a.fuente_pago_id = f.id AND a.estado = 'Activo'
    WHERE f.id = NEW.fuente_pago_id
    GROUP BY f.monto_aprobado;

    v_resta := v_excedente - v_devuelto;
    IF v_resta <= -1 THEN
      RAISE EXCEPTION 'No se puede cambiar este pago: al cliente ya se le devolvió un excedente que dependía de él.';
    END IF;
    v_resta := GREATEST(v_resta, 0);

    FOR p IN
      SELECT e.id, e.monto_esperado, e.monto_excedente
      FROM pagos_excedentes e
      JOIN abonos_historial a ON a.id = e.abono_id
      WHERE a.fuente_pago_id = NEW.fuente_pago_id AND e.estado = 'pendiente'
      ORDER BY e.created_at
      FOR UPDATE OF e
    LOOP
      v_parte := LEAST(p.monto_excedente, v_resta);
      v_resta := v_resta - v_parte;
      IF v_parte < 1 THEN
        UPDATE pagos_excedentes
        SET estado = 'anulado',
            notas = concat_ws(' · ', NULLIF(notas, ''), 'Anulado: el pago cambió y ya no hay excedente')
        WHERE id = p.id;
      ELSIF v_parte <> p.monto_excedente THEN
        UPDATE pagos_excedentes
        SET monto_excedente = v_parte, monto_pagado = p.monto_esperado + v_parte
        WHERE id = p.id;
      END IF;
    END LOOP;

    IF v_resta >= 1 THEN
      RAISE EXCEPTION 'El nuevo monto supera lo pactado en esta fuente de pago. Corrige el monto.';
    END IF;
  END IF;

  -- ── Estado: sigue al saldo. La vivienda y el cliente los actualiza el
  --    trigger sync_estados_on_negociacion ──────────────────────────────
  IF v_neg.estado = 'Completada' AND v_neg.saldo_pendiente > 0 THEN
    UPDATE negociaciones SET estado = 'Activa', fecha_completada = NULL
    WHERE id = v_neg.id;
  ELSIF v_neg.estado = 'Activa' AND v_neg.saldo_pendiente <= 0 AND v_neg.total_abonado > 0
        -- Saldo cero no basta: las fuentes tienen que cubrir el valor de la casa
        AND v_neg.total_fuentes_pago >= v_neg.valor_total_pagar - 1 THEN
    UPDATE negociaciones
    SET estado = 'Completada',
        fecha_completada = ((now() AT TIME ZONE 'America/Bogota')::date::text || ' 12:00:00+00')::timestamptz
    WHERE id = v_neg.id;
  END IF;

  RETURN NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.sincronizar_tras_cambio_abono() FROM PUBLIC, anon, authenticated;

-- Los triggers corren por orden alfabético: este va después de
-- trigger_actualizar_monto_recibido, que es el que recalcula los saldos
DROP TRIGGER IF EXISTS trigger_sincronizar_tras_cambio_abono ON public.abonos_historial;
CREATE TRIGGER trigger_sincronizar_tras_cambio_abono
  AFTER UPDATE OF monto, mora_incluida, estado ON public.abonos_historial
  FOR EACH ROW
  WHEN (OLD.monto IS DISTINCT FROM NEW.monto
     OR OLD.mora_incluida IS DISTINCT FROM NEW.mora_incluida
     OR OLD.estado IS DISTINCT FROM NEW.estado)
  EXECUTE FUNCTION public.sincronizar_tras_cambio_abono();

-- ── 2, 3 y 4. Cambios puntuales sobre las funciones que ya existen ──────────
DO $migracion$
DECLARE
  r     record;
  v_def text;
BEGIN
  FOR r IN
    SELECT * FROM (VALUES
      ('sync_estados_on_negociacion', 'fecha_entrega IS NOT NULL',
       'SET\s+estado\s*=\s*''Asignada''',
       'SET estado = CASE WHEN fecha_entrega IS NOT NULL THEN ''Entregada'' ELSE ''Asignada'' END'),

      ('registrar_renuncia_completa', '''negociaciones'', ''renunciar''',
       '\mBEGIN\M',
       'BEGIN
  IF NOT public.tiene_permiso(auth.uid(), ''negociaciones'', ''renunciar'') THEN
    RAISE EXCEPTION ''No tienes permiso para registrar renuncias.'' USING ERRCODE = ''42501'';
  END IF;
  p_usuario_id := auth.uid();
'),

      ('rebalancear_plan_financiero', '''negociaciones'', ''ajustar''',
       'v_usuario_id\s*:=\s*\(p_payload->>''usuario_id''\)::uuid;',
       'v_usuario_id     := auth.uid();
  IF NOT tiene_permiso(v_usuario_id, ''negociaciones'', ''ajustar'') THEN
    RAISE EXCEPTION ''No tienes permiso para ajustar el cierre financiero.'';
  END IF;'),

      ('reestructurar_credito', 'nueva_fecha_inicio',
       'abonado_previo = v_recibido',
       'abonado_previo = v_recibido,
      fecha_inicio   = COALESCE((p_payload->>''nueva_fecha_inicio'')::date, fecha_inicio)'),

      ('trasladar_vivienda', 'estado <> ''anulado''',
       'FROM pagos_excedentes WHERE negociacion_id = v_origen_id',
       'FROM pagos_excedentes WHERE negociacion_id = v_origen_id AND estado <> ''anulado''')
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

    EXECUTE regexp_replace(v_def, r.patron, r.reemplazo);
  END LOOP;
END
$migracion$;

REVOKE ALL ON FUNCTION public.registrar_renuncia_completa(uuid, text, numeric, text, text, uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.rebalancear_plan_financiero(jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.registrar_renuncia_completa(uuid, text, numeric, text, text, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.rebalancear_plan_financiero(jsonb) TO authenticated;

COMMIT;

-- ── Comprobación: todas las filas deben decir true ──────────────────────────
SELECT 'abonos: sincronización al anular o editar' AS control,
       EXISTS (SELECT 1 FROM pg_trigger
               WHERE tgname = 'trigger_sincronizar_tras_cambio_abono' AND tgenabled <> 'D') AS ok
UNION ALL SELECT 'casa escriturada conserva su estado',
       pg_get_functiondef('public.sync_estados_on_negociacion'::regproc) LIKE '%fecha_entrega IS NOT NULL%'
UNION ALL SELECT 'renuncia: comprueba el permiso',
       pg_get_functiondef('public.registrar_renuncia_completa'::regproc) LIKE '%''renunciar''%'
       AND NOT has_function_privilege('anon', 'public.registrar_renuncia_completa(uuid, text, numeric, text, text, uuid)', 'EXECUTE')
UNION ALL SELECT 'cierre financiero: comprueba el permiso',
       pg_get_functiondef('public.rebalancear_plan_financiero'::regproc) LIKE '%''ajustar''%'
       AND NOT has_function_privilege('anon', 'public.rebalancear_plan_financiero(jsonb)', 'EXECUTE')
UNION ALL SELECT 'reestructurar: guarda la fecha de inicio',
       pg_get_functiondef('public.reestructurar_credito'::regproc) LIKE '%nueva_fecha_inicio%';
