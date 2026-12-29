-- ============================================================================
-- Vistas: sin acceso para visitantes sin sesión
-- ============================================================================
-- Estas vistas pertenecen a postgres y no usan security_invoker, así que no
-- aplican el RLS de sus tablas. Como el rol anon tenía permisos sobre ellas,
-- cualquiera con la clave pública de la app podía leerlas sin iniciar sesión.
--
-- vista_clientes_resumen es además una vista actualizable: permitía modificar
-- y borrar clientes a través de ella, saltándose el RLS de la tabla. La app
-- solo la lee, así que los usuarios con sesión conservan únicamente SELECT.
--
-- La migración 045 ya había quitado el acceso a dos de ellas, pero los
-- privilegios por defecto del esquema se lo devuelven a anon cada vez que una
-- vista se borra y se crea de nuevo. Tras un DROP + CREATE VIEW hay que
-- repetir estos REVOKE.
--
-- Se puede ejecutar más de una vez sin efectos adicionales.
-- ============================================================================

BEGIN;

REVOKE ALL ON
  public.vista_viviendas_completas,
  public.vista_abonos_completos,
  public.vista_clientes_resumen,
  public.vista_usuarios_completos,
  public.v_renuncias_completas,
  public.intereses_completos,
  public.fuentes_pago_con_entidad,
  public.v_auditoria_por_modulo,
  public.vista_documentos_pendientes_fuentes,
  public.vista_manzanas_disponibilidad,
  public.vista_estado_periodos_credito
FROM anon, PUBLIC;

REVOKE INSERT, UPDATE, DELETE, TRUNCATE
  ON public.vista_clientes_resumen FROM authenticated;

COMMIT;

-- Comprobación: anon_lee y anon_escribe deben ser false y sesion_lee true en
-- todas; sesion_escribe debe ser false en vista_clientes_resumen (en las demás
-- da igual: no son vistas actualizables).
SELECT relname AS vista,
       has_table_privilege('anon', oid, 'SELECT')                        AS anon_lee,
       has_table_privilege('anon', oid, 'INSERT, UPDATE, DELETE')        AS anon_escribe,
       has_table_privilege('authenticated', oid, 'SELECT')               AS sesion_lee,
       has_table_privilege('authenticated', oid, 'INSERT, UPDATE, DELETE') AS sesion_escribe
FROM pg_class
WHERE relnamespace = 'public'::regnamespace AND relkind IN ('v', 'm')
ORDER BY relname;
