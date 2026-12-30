-- ============================================================================
-- Revisión previa a 20261230_operaciones_criticas.sql. SOLO LECTURA.
-- ============================================================================
-- Filas 1 a 4: deben decir "listo"; si no, la migración se detendrá sola.
-- Filas 5 a 11: operaciones pasadas que los errores pudieron dejar mal. La
-- migración solo corrige la 5; las demás hay que revisarlas una por una.
-- ============================================================================
WITH funciones AS (
  SELECT f.orden, f.funcion,
         count(p.oid) AS cuantas,
         bool_and(regexp_count(pg_get_functiondef(p.oid), f.patron) = 1) AS forma_ok
  FROM (VALUES
    (1, 'registrar_renuncia_completa', 'tipo\s+IN\s*\(\s*''Crédito Hipotecario''[^)]*\)'),
    (2, 'rebalancear_plan_financiero', 'UPDATE\s+cuotas_credito_constructora\s[^;]*;'),
    (3, 'update_negociaciones_totales', 'WHERE\s+fp\.negociacion_id\s*=\s*v_negociacion_id'),
    (4, 'calcular_valor_total_pagar', 'WHERE\s+fp\.negociacion_id\s*=\s*NEW\.id')
  ) AS f(orden, funcion, patron)
  LEFT JOIN pg_proc p ON p.proname = f.funcion AND p.pronamespace = 'public'::regnamespace
  GROUP BY f.orden, f.funcion
), casos(orden, revision, id) AS (
  SELECT 5, 'Saldo que incluye fuentes ya retiradas (se corrige)', n.id
  FROM negociaciones n
  WHERE n.estado IN ('Activa', 'Suspendida')
    AND EXISTS (SELECT 1 FROM fuentes_pago f WHERE f.negociacion_id = n.id AND f.estado <> 'Activa')
    AND n.saldo_pendiente IS DISTINCT FROM (
      SELECT COALESCE(SUM(f.saldo_pendiente), 0) FROM fuentes_pago f
      WHERE f.negociacion_id = n.id AND f.estado = 'Activa')
  UNION ALL
  SELECT 6, 'Traslado: la negociación anterior conserva dinero recibido', n.id
  FROM negociaciones n
  WHERE n.estado = 'Cerrada por Traslado'
    AND EXISTS (SELECT 1 FROM fuentes_pago f WHERE f.negociacion_id = n.id AND f.monto_recibido > 0)
  UNION ALL
  SELECT 7, 'Traslado: valor posiblemente con gastos y recargo cobrados dos veces', n.id
  FROM negociaciones n JOIN viviendas v ON v.id = n.vivienda_id
  WHERE n.negociacion_origen_id IS NOT NULL
    AND n.valor_negociado = v.valor_total AND v.valor_total <> v.valor_base
  UNION ALL
  SELECT 8, 'Traslado a medias (nueva activa, pero la anterior sigue abierta)', n.id
  FROM negociaciones n JOIN negociaciones o ON o.id = n.negociacion_origen_id
  WHERE o.estado IN ('Activa', 'Suspendida')
  UNION ALL
  SELECT 9, 'Créditos ya reestructurados antes', f.negociacion_id
  FROM creditos_constructora c JOIN fuentes_pago f ON f.id = c.fuente_pago_id
  WHERE c.version_actual > 1
  UNION ALL
  SELECT 10, 'Renuncias con un subsidio o crédito ya desembolsado', r.negociacion_id
  FROM renuncias r
  WHERE EXISTS (
    SELECT 1 FROM fuentes_pago f LEFT JOIN tipos_fuentes_pago t ON t.id = f.tipo_fuente_id
    WHERE f.negociacion_id = r.negociacion_id AND f.monto_recibido > 0
      AND (t.es_subsidio OR t.codigo = 'credito_hipotecario'))
  UNION ALL
  SELECT 11, 'Excedentes devueltos por un monto distinto al real', n.id
  FROM negociaciones n
  WHERE n.excedente_devolucion_estado = 'procesada' AND n.estado IN ('Activa', 'Completada')
    AND abs(COALESCE(n.excedente_devolucion_monto, 0) - (
      SELECT COALESCE(SUM(COALESCE(f.capital_para_cierre, f.monto_aprobado)), 0)
      FROM fuentes_pago f WHERE f.negociacion_id = n.id AND f.estado = 'Activa'
    ) + n.valor_total_pagar) >= 1
), titulos(orden, revision) AS (VALUES
  (5, 'Saldo que incluye fuentes ya retiradas (se corrige)'),
  (6, 'Traslado: la negociación anterior conserva dinero recibido'),
  (7, 'Traslado: valor posiblemente con gastos y recargo cobrados dos veces'),
  (8, 'Traslado a medias (nueva activa, pero la anterior sigue abierta)'),
  (9, 'Créditos ya reestructurados antes'),
  (10, 'Renuncias con un subsidio o crédito ya desembolsado'),
  (11, 'Excedentes devueltos por un monto distinto al real')
)
SELECT orden, 'Función ' || funcion AS revision,
       CASE WHEN cuantas = 1 AND forma_ok THEN 'listo'
            ELSE 'DISTINTA (' || cuantas || ')' END AS resultado,
       NULL AS negociaciones
FROM funciones
UNION ALL
SELECT t.orden, t.revision, count(c.id)::text, string_agg(c.id::text, ', ')
FROM titulos t LEFT JOIN casos c ON c.orden = t.orden
GROUP BY t.orden, t.revision
ORDER BY orden;
