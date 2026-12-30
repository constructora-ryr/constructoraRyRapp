-- ============================================================================
-- Viviendas: "está escriturada" separado de "cuándo se firmó"
-- ============================================================================
-- Ejecutar ANTES de publicar el código que la acompaña, y después de
-- 20261230_abonos_estado_y_permisos.sql. Es una sola transacción. Se puede
-- ejecutar más de una vez: no borra lo que ya se haya confirmado.
--
-- viviendas.escriturada:
--   true  = la escritura se firmó (fecha_entrega guarda el día, si se sabe)
--   false = todavía no se firma
--   NULL  = por confirmar (casas anteriores a este campo)
--
--  1. Casas que ya existen: 'Entregada', o 'Propietario' con fecha = true;
--     'Propietario' sin fecha, o 'Asignada' con fecha = por confirmar;
--     las demás = false.
--  2. Una casa puede quedar escriturada sin fecha.
--  3. Al cambiar de cliente (renuncia, traslado, venta nueva) la escritura
--     empieza de cero: antes conservaba la fecha del cliente anterior.
--  4. Si una negociación pagada vuelve a 'Activa', la casa conserva
--     'Entregada' cuando está escriturada, tenga o no fecha.
-- ============================================================================

BEGIN;

-- ── 1. Campo y valor inicial (solo la primera vez) ──────────────────────────
DO $campo$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns
             WHERE table_schema = 'public' AND table_name = 'viviendas'
               AND column_name = 'escriturada') THEN
    RETURN;
  END IF;

  ALTER TABLE public.viviendas ADD COLUMN escriturada boolean DEFAULT false;

  -- Sin triggers: no es un cambio de los usuarios ni toca fecha_actualizacion
  ALTER TABLE public.viviendas DISABLE TRIGGER USER;
  UPDATE public.viviendas
  SET escriturada = CASE
        WHEN estado = 'Entregada' THEN true
        WHEN estado = 'Propietario' AND fecha_entrega IS NOT NULL THEN true
        ELSE NULL
      END
  WHERE estado IN ('Entregada', 'Propietario')
     OR (estado = 'Asignada' AND fecha_entrega IS NOT NULL);
  ALTER TABLE public.viviendas ENABLE TRIGGER USER;
END
$campo$;

COMMENT ON COLUMN public.viviendas.escriturada IS
  'true = escritura firmada; false = sin firmar; NULL = por confirmar';
COMMENT ON COLUMN public.viviendas.fecha_entrega IS
  'Día en que se firmó la escritura. Puede faltar aunque escriturada = true';

-- ── 2. 'Entregada' exige estar escriturada, ya no tener fecha ───────────────
ALTER TABLE public.viviendas DROP CONSTRAINT IF EXISTS viviendas_entregada_tiene_fecha;
ALTER TABLE public.viviendas DROP CONSTRAINT IF EXISTS viviendas_entregada_escriturada;
ALTER TABLE public.viviendas ADD CONSTRAINT viviendas_entregada_escriturada
  CHECK (estado <> 'Entregada' OR escriturada IS TRUE);

-- ── 3. Mantener juntos los dos datos ────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.normalizar_escritura_vivienda()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.cliente_id IS DISTINCT FROM OLD.cliente_id THEN
    -- Otro cliente (o ninguno): la escritura anterior no le corresponde
    NEW.escriturada := false;
    NEW.fecha_entrega := NULL;
  ELSIF NEW.fecha_entrega IS NOT NULL
        AND NEW.fecha_entrega IS DISTINCT FROM OLD.fecha_entrega THEN
    NEW.escriturada := true;
  ELSIF NEW.estado = 'Entregada' AND OLD.estado <> 'Entregada' THEN
    NEW.escriturada := true;
  ELSIF NEW.escriturada IS FALSE AND OLD.escriturada IS DISTINCT FROM false THEN
    NEW.fecha_entrega := NULL;
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.normalizar_escritura_vivienda() FROM PUBLIC, anon, authenticated;

-- Por orden alfabético corre después de trigger_actualizar_estado_vivienda
DROP TRIGGER IF EXISTS trigger_normalizar_escritura_vivienda ON public.viviendas;
CREATE TRIGGER trigger_normalizar_escritura_vivienda
  BEFORE UPDATE ON public.viviendas
  FOR EACH ROW EXECUTE FUNCTION public.normalizar_escritura_vivienda();

-- ── 4. Reabrir una negociación pagada mira 'escriturada', no la fecha ───────
DO $sync$
DECLARE
  v_def text := pg_get_functiondef('public.sync_estados_on_negociacion'::regproc);
BEGIN
  IF position('WHEN escriturada THEN' IN v_def) > 0 THEN
    RETURN;
  END IF;
  IF regexp_count(v_def, 'WHEN fecha_entrega IS NOT NULL THEN') <> 1 THEN
    RAISE EXCEPTION 'sync_estados_on_negociacion no tiene la forma esperada. No se cambió nada.';
  END IF;
  EXECUTE replace(v_def, 'WHEN fecha_entrega IS NOT NULL THEN', 'WHEN escriturada THEN');
END
$sync$;

COMMIT;

-- La API vuelve a leer las columnas
NOTIFY pgrst, 'reload schema';

-- ── Comprobación: todas las filas deben decir true ──────────────────────────
SELECT 'campo escriturada creado' AS control,
       EXISTS (SELECT 1 FROM information_schema.columns
               WHERE table_schema = 'public' AND table_name = 'viviendas'
                 AND column_name = 'escriturada') AS ok
UNION ALL SELECT 'casas en estado Escriturada marcadas',
       NOT EXISTS (SELECT 1 FROM viviendas WHERE estado = 'Entregada' AND escriturada IS NOT TRUE)
UNION ALL SELECT 'la fecha ya no es obligatoria',
       NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'viviendas_entregada_tiene_fecha')
UNION ALL SELECT 'la escritura se reinicia al cambiar de cliente',
       EXISTS (SELECT 1 FROM pg_trigger
               WHERE tgname = 'trigger_normalizar_escritura_vivienda' AND tgenabled <> 'D')
UNION ALL SELECT 'reabrir negociación mira escriturada',
       pg_get_functiondef('public.sync_estados_on_negociacion'::regproc) LIKE '%WHEN escriturada THEN%'
UNION ALL SELECT 'triggers de viviendas activos',
       NOT EXISTS (SELECT 1 FROM pg_trigger
                   WHERE tgrelid = 'public.viviendas'::regclass AND NOT tgisinternal AND tgenabled = 'D');
