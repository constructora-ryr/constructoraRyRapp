-- ============================================================================
-- Revisión previa a 20261230_abonos_estado_y_permisos.sql. SOLO LECTURA.
-- ============================================================================
-- Filas 1 a 5: deben decir "listo"; si no, la migración se detendrá sola.
-- Filas 6 a 11: casos que los errores pudieron dejar mal. La migración no los
-- modifica: hay que revisarlos uno por uno.
-- ============================================================================
WITH funciones AS (
  SELECT f.orden, f.funcion, count(p.oid) AS cuantas,
         bool_and(regexp_count(pg_get_functiondef(p.oid), f.patron) = 1) AS forma_ok
  FROM (VALUES
    (1, 'sync_estados_on_negociacion', 'SET\s+estado\s*=\s*''Asignada'''),
    (2, 'registrar_renuncia_completa', '\mBEGIN\M'),
    (3, 'rebalancear_plan_financiero', 'v_usuario_id\s*:=\s*\(p_payload->>''usuario_id''\)::uuid;'),
    (4, 'reestructurar_credito', 'abonado_previo = v_recibido'),
    (5, 'trasladar_vivienda', 'FROM pagos_excedentes WHERE negociacion_id = v_origen_id')
  ) AS f(orden, funcion, patron)
  LEFT JOIN pg_proc p ON p.proname = f.funcion AND p.pronamespace = 'public'::regnamespace
  GROUP BY f.orden, f.funcion
), casos(orden, id) AS (
  SELECT 6, v.negociacion_id FROM viviendas v
  WHERE v.estado = 'Asignada' AND v.fecha_entrega IS NOT NULL
  UNION ALL
  SELECT 7, n.id FROM negociaciones n WHERE n.estado = 'Completada' AND n.saldo_pendiente > 0
  UNION ALL
  SELECT 8, n.id FROM negociaciones n
  WHERE n.estado = 'Activa' AND n.saldo_pendiente <= 0 AND n.total_abonado > 0
  UNION ALL
  SELECT 9, e.negociacion_id
  FROM pagos_excedentes e JOIN abonos_historial a ON a.id = e.abono_id
  WHERE a.estado = 'Anulado' AND e.estado = 'pendiente'
  UNION ALL
  SELECT DISTINCT 10, f.negociacion_id
  FROM creditos_constructora c
  JOIN fuentes_pago f ON f.id = c.fuente_pago_id AND f.estado = 'Activa'
  JOIN cuotas_credito q ON q.fuente_pago_id = c.fuente_pago_id AND q.version_plan = c.version_actual
  WHERE c.version_actual = 1
    AND q.fecha_vencimiento <> (c.fecha_inicio + make_interval(months => q.numero_cuota))::date
  UNION ALL
  SELECT 11, f.negociacion_id
  FROM creditos_constructora c JOIN fuentes_pago f ON f.id = c.fuente_pago_id
  WHERE c.version_actual > 1
), titulos(orden, revision) AS (VALUES
  (6, 'Casas con fecha de escritura que figuran solo como asignadas'),
  (7, 'Negociaciones completadas con saldo pendiente'),
  (8, 'Negociaciones activas sin saldo pendiente'),
  (9, 'Excedentes por devolver de un pago ya anulado'),
  (10, 'Créditos con cuotas en fechas que no corresponden a su inicio'),
  (11, 'Créditos ya reestructurados (su fecha de inicio puede ser la anterior)')
)
SELECT orden, 'Función ' || funcion AS revision,
       CASE WHEN cuantas = 1 AND forma_ok THEN 'listo'
            ELSE 'DISTINTA (' || cuantas || ')' END AS resultado,
       NULL AS negociaciones
FROM funciones
UNION ALL
SELECT t.orden, t.revision, count(c.orden)::text, string_agg(c.id::text, ', ')
FROM titulos t LEFT JOIN casos c ON c.orden = t.orden
GROUP BY t.orden, t.revision
ORDER BY orden;
