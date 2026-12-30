import { NextRequest, NextResponse } from 'next/server'

import { getServerPermissions } from '@/lib/auth/server'
import { adminComo } from '@/lib/supabase/admin'
import type { Database } from '@/lib/supabase/database.types'
import { createRouteClient } from '@/lib/supabase/server-route'
import { formatCurrency } from '@/lib/utils/format.utils'
import { logger } from '@/lib/utils/logger'

type DocumentoClienteInsert =
  Database['public']['Tables']['documentos_cliente']['Insert']

const DOCS_BUCKET = 'documentos-clientes'

/**
 * POST /api/negociaciones/procesar-devolucion-excedente
 *
 * Registra la devolución del excedente financiero a un cliente.
 * El excedente ocurre cuando la suma de fuentes > valor_total_pagar.
 * Sube el comprobante al bucket documentos-clientes y actualiza la negociación.
 *
 * Body: multipart/form-data
 *   - negociacion_id: string
 *   - monto: number
 *   - fecha: string (YYYY-MM-DD)
 *   - metodo: string
 *   - numero_comprobante?: string
 *   - notas?: string
 *   - comprobante: File
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createRouteClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }
    const admin = adminComo(user.id)

    // Requiere permiso de editar negociaciones (o ser admin)
    const permisos = await getServerPermissions('negociaciones')
    if (!permisos.canEdit && !permisos.isAdmin) {
      return NextResponse.json(
        { error: 'No tienes permisos para registrar devoluciones' },
        { status: 403 }
      )
    }

    const formData = await request.formData()
    const negociacion_id = formData.get('negociacion_id') as string | null
    const monto = Number(formData.get('monto'))
    const fecha = formData.get('fecha') as string | null
    const metodo = formData.get('metodo') as string | null
    const numero_comprobante =
      (formData.get('numero_comprobante') as string | null)?.trim() || null
    const notas = (formData.get('notas') as string | null)?.trim() || null
    const comprobanteFile = formData.get('comprobante') as File | null

    // Validaciones
    if (!negociacion_id || !monto || !fecha || !metodo || !comprobanteFile) {
      return NextResponse.json(
        {
          error:
            'Faltan campos obligatorios: negociacion_id, monto, fecha, metodo, comprobante',
        },
        { status: 400 }
      )
    }

    if (monto <= 0) {
      return NextResponse.json(
        { error: 'El monto debe ser mayor a cero' },
        { status: 400 }
      )
    }

    // Validar tipo de archivo en servidor (no confiar en el nombre ni en el header del browser)
    const MIMES_VALIDOS: Record<string, string> = {
      'application/pdf': 'pdf',
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
    }
    const extPermitida = MIMES_VALIDOS[comprobanteFile.type]
    if (!extPermitida) {
      return NextResponse.json(
        {
          error:
            'Tipo de archivo no permitido. Solo se aceptan PDF, JPG, PNG o WebP.',
        },
        { status: 400 }
      )
    }

    // Validar tamaño máximo: 10 MB
    const MAX_BYTES = 10 * 1024 * 1024
    if (comprobanteFile.size > MAX_BYTES) {
      return NextResponse.json(
        { error: 'El archivo no puede superar 10 MB.' },
        { status: 400 }
      )
    }

    const { data: neg, error: negError } = await admin
      .from('negociaciones')
      .select(
        `id, cliente_id, valor_total_pagar, excedente_devolucion_estado,
         fuentes_pago(monto_aprobado, capital_para_cierre, estado),
         viviendas!negociaciones_vivienda_id_fkey(numero, manzanas(nombre, proyectos(nombre)))`
      )
      .eq('id', negociacion_id)
      .maybeSingle()

    if (negError) {
      logger.error('❌ Error leyendo negociación para devolución:', negError)
      return NextResponse.json(
        { error: 'No se pudo verificar la negociación. Intenta de nuevo.' },
        { status: 500 }
      )
    }
    if (!neg) {
      return NextResponse.json(
        { error: 'Negociación no encontrada' },
        { status: 404 }
      )
    }

    if (neg.excedente_devolucion_estado === 'procesada') {
      return NextResponse.json(
        { error: 'La devolución ya fue procesada anteriormente' },
        { status: 409 }
      )
    }

    // El excedente lo define la BD, no el formulario: lo que suman las fuentes
    // activas por encima de lo que cuesta la vivienda
    const excedente =
      neg.fuentes_pago
        .filter(f => f.estado === 'Activa')
        .reduce((s, f) => s + (f.capital_para_cierre ?? f.monto_aprobado), 0) -
      (neg.valor_total_pagar ?? 0)

    if (!neg.valor_total_pagar || excedente < 1) {
      return NextResponse.json(
        { error: 'Esta negociación no tiene un excedente por devolver' },
        { status: 409 }
      )
    }
    if (Math.abs(monto - excedente) >= 1) {
      return NextResponse.json(
        {
          error: `El excedente actual es ${formatCurrency(excedente)}. Recarga la página y vuelve a intentarlo.`,
        },
        { status: 409 }
      )
    }

    // Subir comprobante a documentos-clientes (única copia — aparece en pestaña
    // Documentos y es vinculable desde el historial del cliente)
    // La extensión se deriva del MIME validado (no del nombre del archivo)
    const timestamp = Date.now()
    const fileName = `${timestamp}.${extPermitida}`
    const filePath = `${neg.cliente_id}/devoluciones/${negociacion_id}/${fileName}`

    const arrayBuffer = await comprobanteFile.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    const { error: uploadError } = await admin.storage
      .from(DOCS_BUCKET)
      .upload(filePath, buffer, {
        contentType: comprobanteFile.type,
        upsert: false,
      })

    if (uploadError) {
      logger.error(
        '❌ Error subiendo comprobante devolución excedente:',
        uploadError
      )
      return NextResponse.json(
        { error: `Error al subir comprobante: ${uploadError.message}` },
        { status: 500 }
      )
    }

    // Crear registro en documentos_cliente para que aparezca en la pestaña Documentos
    const docData: DocumentoClienteInsert = {
      cliente_id: neg.cliente_id,
      titulo: 'Comprobante Devolución Excedente',
      descripcion: notas || null,
      nombre_archivo: fileName,
      nombre_original: comprobanteFile.name,
      tamano_bytes: comprobanteFile.size,
      tipo_mime: comprobanteFile.type,
      url_storage: filePath,
      subido_por: user.id,
      fecha_documento: fecha,
      es_importante: false,
      es_documento_identidad: false,
      tipo_documento: 'comprobante_devolucion_excedente',
      metadata: { negociacion_id, monto_devolucion: monto },
      version: 1,
      es_version_actual: true,
      estado: 'activo',
    }

    const { data: documento, error: docInsertError } = await admin
      .from('documentos_cliente')
      .insert(docData)
      .select('id')
      .single()

    if (docInsertError) {
      // El archivo subió pero no se registró — limpiar y fallar
      await admin.storage.from(DOCS_BUCKET).remove([filePath])
      logger.error(
        '❌ Error registrando documento de devolución:',
        docInsertError
      )
      return NextResponse.json(
        { error: 'Error al registrar el documento de devolución' },
        { status: 500 }
      )
    }

    // No se toca saldo_pendiente: lo recalcula el trigger de BD según los
    // saldos de fuentes_pago. El subsidio puede seguir pendiente de desembolso.
    const updatePayload = {
      excedente_devolucion_estado: 'procesada',
      excedente_devolucion_monto: monto,
      excedente_devolucion_fecha: fecha,
      excedente_devolucion_metodo: metodo,
      excedente_devolucion_numero_comprobante: numero_comprobante,
      excedente_devolucion_comprobante_url: filePath,
      excedente_devolucion_notas: notas,
      excedente_devolucion_procesado_por: user.email ?? user.id,
      excedente_devolucion_procesado_en: new Date().toISOString(),
    }

    // La condición sobre el estado impide registrar dos veces la misma
    // devolución aunque lleguen dos solicitudes a la vez
    const { data: actualizadas, error: updateError } = await admin
      .from('negociaciones')
      .update(updatePayload)
      .eq('id', negociacion_id)
      .or(
        'excedente_devolucion_estado.is.null,excedente_devolucion_estado.neq.procesada'
      )
      .select('id')

    if (updateError || !actualizadas?.length) {
      await Promise.all([
        admin.from('documentos_cliente').delete().eq('id', documento.id),
        admin.storage.from(DOCS_BUCKET).remove([filePath]),
      ])
      if (!updateError) {
        return NextResponse.json(
          { error: 'La devolución ya fue procesada anteriormente' },
          { status: 409 }
        )
      }
      logger.error(
        '❌ Error actualizando negociación con devolución:',
        updateError
      )
      return NextResponse.json(
        { error: 'Error al registrar la devolución' },
        { status: 500 }
      )
    }

    // Evento legible para el historial del cliente. Si falla no se deshace la
    // devolución: el cambio ya lo registran los triggers de la BD.
    const { data: perfil } = await admin
      .from('usuarios')
      .select('nombres, apellidos')
      .eq('id', user.id)
      .maybeSingle()
    const manzana = neg.viviendas?.manzanas

    const { error: auditError } = await admin.from('audit_log').insert({
      tabla: 'negociaciones',
      accion: 'UPDATE',
      registro_id: negociacion_id,
      modulo: 'excedente_devolucion_procesada',
      usuario_id: user.id,
      usuario_email: user.email ?? '',
      metadata: {
        cliente_id: neg.cliente_id,
        monto_devuelto: monto,
        metodo_devolucion: metodo,
        numero_comprobante,
        fecha_devolucion: fecha,
        notas_cierre: notas,
        procesado_por: perfil
          ? `${perfil.nombres} ${perfil.apellidos}`.trim()
          : (user.email ?? user.id),
        vivienda_numero: neg.viviendas?.numero ?? null,
        manzana_nombre: manzana?.nombre ?? null,
        proyecto_nombre: manzana?.proyectos?.nombre ?? null,
        comprobante_path: filePath,
      },
    })
    if (auditError) {
      logger.error(
        '⚠️ Error registrando audit_log de devolución excedente:',
        auditError
      )
    }

    return NextResponse.json({ ok: true, comprobante_path: filePath })
  } catch (err) {
    logger.error('❌ Error inesperado en procesar-devolucion-excedente:', err)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
