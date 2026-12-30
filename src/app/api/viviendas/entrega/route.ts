import { NextRequest, NextResponse } from 'next/server'

import { getServerPermissions } from '@/lib/auth/server'
import { adminComo } from '@/lib/supabase/admin'
import type { Json } from '@/lib/supabase/database.types'
import { createRouteClient } from '@/lib/supabase/server-route'
import { formatDateForDB } from '@/lib/utils/date.utils'
import { logger } from '@/lib/utils/logger'

const error = (mensaje: string, status: number) =>
  NextResponse.json({ error: mensaje }, { status })

/**
 * PATCH /api/viviendas/entrega
 * Body: { vivienda_id: string; fecha: string | null } (YYYY-MM-DD)
 *
 * Registra o corrige el día en que se firmó el acta de entrega; con null la
 * borra (registrada por error). No cambia el estado ni exige que la casa esté
 * pagada o escriturada.
 */
export async function PATCH(request: NextRequest) {
  const supabase = await createRouteClient()
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()
  if (authError || !user) return error('No autenticado', 401)

  const permisos = await getServerPermissions('viviendas')
  if (!permisos.canEdit) {
    return error('No tienes permisos para modificar viviendas', 403)
  }

  const { vivienda_id, fecha } = await request.json()
  if (!vivienda_id) return error('Falta la vivienda', 400)
  const borrar = fecha === null
  if (
    !borrar &&
    (typeof fecha !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(fecha))
  ) {
    return error('La fecha de entrega no es válida', 400)
  }
  const hoy = new Date().toLocaleDateString('en-CA', {
    timeZone: 'America/Bogota',
  })
  if (!borrar && fecha > hoy)
    return error('La fecha de entrega no puede ser futura', 400)

  const { data: vivienda } = await supabase
    .from('viviendas')
    .select(
      'id, cliente_id, fecha_acta_entrega, numero, manzanas(nombre, proyectos(nombre))'
    )
    .eq('id', vivienda_id)
    .maybeSingle()
  if (!vivienda) return error('Vivienda no encontrada', 404)
  if (!vivienda.cliente_id) return error('La vivienda no tiene cliente', 400)

  if (borrar && !vivienda.fecha_acta_entrega) {
    return error('La vivienda no tiene fecha de entrega registrada', 409)
  }

  const cambios = {
    fecha_acta_entrega: borrar ? null : formatDateForDB(fecha),
  }
  const admin = adminComo(user.id)
  const { data: actualizada, error: updateError } = await admin
    .from('viviendas')
    .update(cambios)
    .eq('id', vivienda_id)
    .eq('cliente_id', vivienda.cliente_id)
    .select('id')
    .maybeSingle()

  if (updateError) {
    logger.error('Error al registrar la entrega:', updateError)
    return error('Error al guardar la entrega: ' + updateError.message, 500)
  }
  if (!actualizada) {
    return error('La vivienda cambió. Recarga e inténtalo de nuevo.', 409)
  }

  const { error: auditError } = await admin.from('audit_log').insert({
    accion: 'UPDATE',
    tabla: 'viviendas',
    registro_id: vivienda_id,
    usuario_id: user.id,
    usuario_email: user.email ?? '',
    datos_anteriores: {
      fecha_acta_entrega: vivienda.fecha_acta_entrega,
    } as Json,
    datos_nuevos: cambios as Json,
    metadata: {
      accion_descripcion: borrar
        ? 'Fecha de entrega borrada'
        : vivienda.fecha_acta_entrega
          ? 'Fecha de entrega actualizada'
          : 'Entrega de la vivienda registrada',
      vivienda_numero: vivienda.numero,
      manzana_nombre: vivienda.manzanas?.nombre ?? null,
      proyecto_nombre: vivienda.manzanas?.proyectos?.nombre ?? null,
    } as Json,
    modulo: 'viviendas',
  })
  if (auditError) logger.error('Error registrando la entrega:', auditError)

  return NextResponse.json({ success: true })
}
