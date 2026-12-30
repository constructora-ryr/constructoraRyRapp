import { NextRequest, NextResponse } from 'next/server'

import { getServerPermissions } from '@/lib/auth/server'
import { adminComo } from '@/lib/supabase/admin'
import type { Json } from '@/lib/supabase/database.types'
import { createRouteClient } from '@/lib/supabase/server-route'
import { formatDateForDB } from '@/lib/utils/date.utils'
import { logger } from '@/lib/utils/logger'

/**
 * PATCH /api/viviendas/escriturar
 * Body: { vivienda_id: string; fecha_escritura: string; solo_fecha?: boolean }
 * (fecha en formato YYYY-MM-DD)
 *
 * - Marca una vivienda 'Asignada' como Escriturada (estado 'Entregada' en BD).
 * - Con `solo_fecha`, registra o corrige la fecha de una vivienda que ya está
 *   'Entregada' o 'Propietario', sin tocar su estado.
 */
export async function PATCH(request: NextRequest) {
  const supabase = await createRouteClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
  }
  const admin = adminComo(user.id)

  const permisos = await getServerPermissions('viviendas')
  if (!permisos.canEdit) {
    return NextResponse.json(
      { error: 'No tienes permisos para modificar viviendas' },
      { status: 403 }
    )
  }

  const body = await request.json()
  const { vivienda_id, fecha_escritura } = body
  const soloFecha = body.solo_fecha === true

  if (!vivienda_id || !fecha_escritura) {
    return NextResponse.json(
      { error: 'Se requiere vivienda_id y fecha_escritura' },
      { status: 400 }
    )
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha_escritura)) {
    return NextResponse.json(
      { error: 'La fecha de escritura no es válida' },
      { status: 400 }
    )
  }

  // Verificar que la vivienda existe y su estado permite la acción
  const { data: vivienda, error: fetchError } = await supabase
    .from('viviendas')
    .select(
      'id, estado, fecha_entrega, numero, manzana_id, cliente_id, manzanas(nombre, proyectos(nombre))'
    )
    .eq('id', vivienda_id)
    .single()

  if (fetchError || !vivienda) {
    return NextResponse.json(
      { error: 'Vivienda no encontrada' },
      { status: 404 }
    )
  }

  if (
    soloFecha &&
    vivienda.estado !== 'Entregada' &&
    vivienda.estado !== 'Propietario'
  ) {
    return NextResponse.json(
      { error: 'La vivienda todavía no está escriturada' },
      { status: 400 }
    )
  }

  if (!soloFecha && vivienda.estado !== 'Asignada') {
    return NextResponse.json(
      {
        error: `Solo se puede escriturar una vivienda Asignada. Estado actual: ${vivienda.estado}`,
      },
      { status: 400 }
    )
  }

  const fechaDB = formatDateForDB(fecha_escritura)

  const cambios = soloFecha
    ? { fecha_entrega: fechaDB }
    : { estado: 'Entregada', fecha_entrega: fechaDB }
  const descripcion = soloFecha
    ? 'Fecha de escritura actualizada'
    : 'Vivienda marcada como Escriturada'

  const { data: viviendaActualizada, error: updateError } = await admin
    .from('viviendas')
    .update(cambios)
    .eq('id', vivienda_id)
    .select()
    .single()

  if (updateError) {
    logger.error('Error al escriturar vivienda:', updateError)
    return NextResponse.json(
      { error: 'Error al actualizar la vivienda: ' + updateError.message },
      { status: 500 }
    )
  }

  // Audit log — sincrónico para garantizar persistencia en serverless
  try {
    const manzanas = vivienda.manzanas as {
      nombre: string
      proyectos: { nombre: string }
    } | null
    await admin.from('audit_log').insert({
      accion: 'UPDATE',
      tabla: 'viviendas',
      registro_id: vivienda_id,
      usuario_id: user.id,
      usuario_email: user.email ?? '',
      datos_anteriores: {
        estado: vivienda.estado,
        fecha_entrega: vivienda.fecha_entrega,
      } as unknown as Json,
      datos_nuevos: cambios as unknown as Json,
      metadata: {
        accion_descripcion: descripcion,
        vivienda_numero: vivienda.numero,
        manzana_nombre: manzanas?.nombre ?? null,
        proyecto_nombre: manzanas?.proyectos?.nombre ?? null,
        fecha_escritura: fechaDB,
      } as unknown as Json,
      modulo: 'viviendas',
    })
  } catch (auditError) {
    logger.error('Error registrando audit de escritura:', auditError)
  }

  return NextResponse.json({
    success: true,
    vivienda: viviendaActualizada,
    message: descripcion,
  })
}
