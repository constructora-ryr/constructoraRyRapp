-- ============================================================================
-- Viviendas: fecha de entrega al cliente (firma del acta de entrega)
-- ============================================================================
-- Ejecutar ANTES de publicar el código que la acompaña, y después de
-- 20261230_vivienda_escriturada.sql. Es una sola transacción y se puede
-- ejecutar más de una vez.
--
-- OJO con los nombres: viviendas.fecha_entrega guarda la firma de la ESCRITURA
-- (nombre heredado). La entrega de la casa es fecha_acta_entrega.
--
--  1. Campo fecha_acta_entrega. No depende del pago ni de la escritura: la casa
--     puede entregarse antes de terminar de pagarse.
--  2. Al cambiar de cliente se borra, igual que la escritura.
-- ============================================================================

BEGIN;

DO $previo$
BEGIN
  IF to_regprocedure('public.normalizar_escritura_vivienda()') IS NULL THEN
    RAISE EXCEPTION 'Falta ejecutar antes 20261230_vivienda_escriturada.sql. No se cambió nada.';
  END IF;
END
$previo$;

ALTER TABLE public.viviendas ADD COLUMN IF NOT EXISTS fecha_acta_entrega timestamptz;

COMMENT ON COLUMN public.viviendas.fecha_acta_entrega IS
  'Día en que se firmó el acta de entrega de la casa. NULL = sin registrar';

CREATE OR REPLACE FUNCTION public.normalizar_escritura_vivienda()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.cliente_id IS DISTINCT FROM OLD.cliente_id THEN
    -- Otro cliente (o ninguno): escritura y entrega anteriores no le corresponden
    NEW.escriturada := false;
    NEW.fecha_entrega := NULL;
    NEW.fecha_acta_entrega := NULL;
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

COMMIT;

-- La API vuelve a leer las columnas
NOTIFY pgrst, 'reload schema';

-- ── Comprobación: todas las filas deben decir true ──────────────────────────
SELECT 'campo fecha_acta_entrega creado' AS control,
       EXISTS (SELECT 1 FROM information_schema.columns
               WHERE table_schema = 'public' AND table_name = 'viviendas'
                 AND column_name = 'fecha_acta_entrega') AS ok
UNION ALL SELECT 'la entrega se reinicia al cambiar de cliente',
       pg_get_functiondef('public.normalizar_escritura_vivienda()'::regprocedure) LIKE '%fecha_acta_entrega := NULL%'
       AND EXISTS (SELECT 1 FROM pg_trigger
                   WHERE tgname = 'trigger_normalizar_escritura_vivienda' AND tgenabled <> 'D');
