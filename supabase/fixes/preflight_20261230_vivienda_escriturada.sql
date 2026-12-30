-- ============================================================================
-- Revisión previa a 20261230_vivienda_escriturada.sql (SOLO LECTURA)
-- ============================================================================
-- La primera fila debe decir "listo". Las demás muestran cómo quedaría cada
-- grupo y la lista de casas por confirmar. No muestra nombres de clientes.
-- ============================================================================
WITH casas AS (
  SELECT v.estado, v.fecha_entrega,
         'Casa ' || m.nombre || v.numero || ', ' || p.nombre AS casa,
         CASE
           WHEN v.estado = 'Entregada'
             OR (v.estado = 'Propietario' AND v.fecha_entrega IS NOT NULL) THEN 'escriturada'
           WHEN v.estado = 'Propietario'
             OR (v.estado = 'Asignada' AND v.fecha_entrega IS NOT NULL) THEN 'por confirmar'
           ELSE 'sin firmar'
         END AS grupo
  FROM viviendas v
  JOIN manzanas m ON m.id = v.manzana_id
  JOIN proyectos p ON p.id = m.proyecto_id
)
SELECT 1 AS orden, 'función sync_estados_on_negociacion' AS dato,
       CASE WHEN regexp_count(pg_get_functiondef('public.sync_estados_on_negociacion'::regproc),
                              'WHEN fecha_entrega IS NOT NULL THEN') = 1
            THEN 'listo' ELSE 'DISTINTA' END AS resultado
UNION ALL SELECT 2, 'quedarían ' || grupo, count(*)::text FROM casas GROUP BY grupo
UNION ALL SELECT 3, 'disponibles con fecha de un cliente anterior', count(*)::text
  FROM casas WHERE estado = 'Disponible' AND fecha_entrega IS NOT NULL
UNION ALL SELECT 4, casa,
       'por confirmar' || COALESCE(' (tiene fecha ' || fecha_entrega::date || ')', '')
  FROM casas WHERE grupo = 'por confirmar'
ORDER BY 1, 2;
