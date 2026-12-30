-- Devolución de un pago de más: se guarda cómo se devolvió y el número del
-- comprobante, igual que en la devolución del excedente de las fuentes.
-- Se puede ejecutar más de una vez.
BEGIN;

ALTER TABLE public.pagos_excedentes
  ADD COLUMN IF NOT EXISTS metodo_devolucion  text,
  ADD COLUMN IF NOT EXISTS numero_comprobante text;

-- La fecha se guardaba a medianoche UTC y en Colombia se veía el día anterior
UPDATE public.pagos_excedentes
SET fecha_procesado = fecha_procesado + interval '12 hours'
WHERE estado = 'procesado'
  AND (fecha_procesado AT TIME ZONE 'UTC')::time = '00:00:00';

COMMIT;

NOTIFY pgrst, 'reload schema';

-- ── Comprobación: las dos filas deben decir true ────────────────────────────
SELECT 'pagos de más: método y número de la devolución' AS control,
       count(*) = 2 AS ok
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'pagos_excedentes'
  AND column_name IN ('metodo_devolucion', 'numero_comprobante')
UNION ALL
SELECT 'pagos de más: fechas en el día correcto',
       NOT EXISTS (SELECT 1 FROM public.pagos_excedentes
                   WHERE estado = 'procesado'
                     AND (fecha_procesado AT TIME ZONE 'UTC')::time = '00:00:00');
