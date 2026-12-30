import { NextRequest, NextResponse } from 'next/server'

import { getServerPermissions } from '@/lib/auth/server'
import { adminComo } from '@/lib/supabase/admin'
import type { Json } from '@/lib/supabase/database.types'
import { createRouteClient } from '@/lib/supabase/server-route'
import { formatDateForDB } from '@/lib/utils/date.utils'
import { logger } from '@/lib/utils/logger'
import { estadoEscritura } from '@/modules/viviendas/utils/escritura'

/**
 * PATCH /api/viviendas/escriturar
 * Body: { vivienda_id: string; fecha_escritura?: string | null;
 *         solo_fecha?: boolean; escriturada?: false }
 * (fecha en formato YYYY-MM-DD; sin ella = firmada, pero no se sabe cuándo)
 *
 * - Marca la escritura como firmada. Una vivienda 'Asignada' pasa a
 *   Escriturada ('Entregada' en BD); una 'Propietario' conserva su estado.
 * - Con `solo_fecha`, registra o corrige la fecha de una ya escriturada.
 * - Con `escriturada: false`, confirma que una casa "por confirmar" todavía no
 *   se ha firmado.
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
  const sinFirmar = body.escriturada === false

  if (!vivienda_id || (soloFecha && !fecha_escritura)) {
    return NextResponse.json(
      { error: 'Faltan datos de la vivienda o la fecha de escritura' },
      { status: 400 }
    )
  }

  if (fecha_escritura && !/^\d{4}-\d{2}-\d{2}$/.test(fecha_escritura)) {
    return NextResponse.json(
      { error: 'La fecha de escritura no es válida' },
      { status: 400 }
    )
  }

  // Verificar que la vivienda existe y su estado permite la acción
  const { data: vivienda, error: fetchError } = await supabase
    .from('viviendas')
    .select(
      'id, estado, escriturada, fecha_entrega, numero, manzana_id, cliente_id, manzanas(nombre, proyectos(nombre))'
    )
    .eq('id', vivienda_id)
    .single()

  if (fetchError || !vivienda) {
    return NextResponse.json(
      { error: 'Vivienda no encontrada' },
      { status: 404 }
    )
  }

  const situacion = estadoEscritura(vivienda)

  if (soloFecha && situacion !== 'firmada') {
    return NextResponse.json(
      { error: 'La vivienda todavía no está escriturada' },
      { status: 400 }
    )
  }

  if (sinFirmar && situacion !== 'por_confirmar') {
    return NextResponse.json(
      { error: 'La escritura de esta vivienda ya no está por confirmar' },
      { status: 409 }
    )
  }

  if (!soloFecha && situacion === 'firmada') {
    return NextResponse.json(
      { error: 'La vivienda ya está escriturada' },
      { status: 409 }
    )
  }

  if (vivienda.estado === 'Disponible') {
    return NextResponse.json(
      { error: 'Una vivienda disponible no tiene escritura por firmar' },
      { status: 400 }
    )
  }

  const fechaDB =
    fecha_escritura && !sinFirmar ? formatDateForDB(fecha_escritura) : null

  const cambios = sinFirmar
    ? { escriturada: false, fecha_entrega: null }
    : soloFecha
      ? { fecha_entrega: fechaDB }
      : {
          escriturada: true,
          fecha_entrega: fechaDB,
          ...(vivienda.estado === 'Asignada' ? { estado: 'Entregada' } : {}),
        }
  const descripcion = sinFirmar
    ? 'Escritura confirmada como pendiente'
    : soloFecha
      ? 'Fecha de escritura actualizada'
      : 'Vivienda marcada como Escriturada'

  const { data: viviendaActualizada, error: updateError } = await admin
    .from('viviendas')
    .update(cambios)
    .eq('id', vivienda_id)
    .eq('estado', vivienda.estado)
    .select()
    .maybeSingle()

  if (updateError) {
    logger.error('Error al escriturar vivienda:', updateError)
    return NextResponse.json(
      { error: 'Error al actualizar la vivienda: ' + updateError.message },
      { status: 500 }
    )
  }

  if (!viviendaActualizada) {
    return NextResponse.json(
      { error: 'La vivienda cambió de estado. Recarga e inténtalo de nuevo.' },
      { status: 409 }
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
        escriturada: vivienda.escriturada,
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
