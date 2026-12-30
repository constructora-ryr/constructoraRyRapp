import { NextRequest, NextResponse } from 'next/server'

import { getServerPermissions } from '@/lib/auth/server'
import { adminComo } from '@/lib/supabase/admin'
import { createRouteClient } from '@/lib/supabase/server-route'
import { formatDateForDB } from '@/lib/utils/date.utils'
import { formatCurrency } from '@/lib/utils/format.utils'
import { logger } from '@/lib/utils/logger'
import {
  calcularExcedenteFuentes,
  ESTADOS_CON_DEVOLUCION,
  METODOS_DEVOLUCION,
} from '@/modules/abonos/utils/devolucion-excedente'

const BUCKET = 'documentos-clientes'
const MAX_BYTES = 10 * 1024 * 1024
const EXTENSION: Record<string, string> = {
  'application/pdf': 'pdf',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
}

const error = (mensaje: string, status: number) =>
  NextResponse.json({ error: mensaje }, { status })

/**
 * POST /api/negociaciones/procesar-devolucion-excedente
 *
 * Registra que ya se le devolvió dinero a un cliente que conserva su casa.
 * Sin pago_excedente_id es el excedente de las fuentes (exige que ya se haya
 * recibido todo); con él, un pago de más (solo administradores).
 *
 * Body: multipart/form-data
 *   - negociacion_id, monto, fecha (YYYY-MM-DD), metodo, comprobante: File
 *   - pago_excedente_id?, numero_comprobante?, notas?
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createRouteClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()
    if (authError || !user) return error('No autenticado', 401)

    const datos = await request.formData()
    const texto = (campo: string) => {
      const v = datos.get(campo)
      return typeof v === 'string' ? v.trim() || null : null
    }
    const negociacionId = texto('negociacion_id')
    const pagoId = texto('pago_excedente_id')
    const monto = Number(texto('monto'))
    const fecha = texto('fecha')
    const metodo = texto('metodo')
    const numeroComprobante = texto('numero_comprobante')
    const notas = texto('notas')
    const archivo = datos.get('comprobante')

    const permisos = await getServerPermissions('negociaciones')
    if (pagoId ? !permisos.isAdmin : !permisos.canEdit) {
      return error('No tienes permisos para registrar esta devolución', 403)
    }

    // ── Validaciones del formulario ──────────────────────────────────────
    if (!negociacionId || !(monto > 0) || !fecha || !metodo) {
      return error('Faltan datos de la devolución', 400)
    }
    const hoy = new Date().toLocaleDateString('en-CA', {
      timeZone: 'America/Bogota',
    })
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || fecha > hoy) {
      return error('La fecha de la devolución no es válida o es futura', 400)
    }
    if (!(METODOS_DEVOLUCION as readonly string[]).includes(metodo)) {
      return error('El método de devolución no es válido', 400)
    }
    if (!(archivo instanceof File)) return error('Falta el comprobante', 400)
    // La extensión sale del tipo permitido, no del nombre del archivo
    const extension = EXTENSION[archivo.type]
    if (!extension) {
      return error('El comprobante debe ser PDF, JPG, PNG o WebP', 400)
    }
    if (archivo.size > MAX_BYTES) {
      return error('El archivo no puede superar 10 MB', 400)
    }

    // ── La negociación y lo que se debe devolver ─────────────────────────
    const admin = adminComo(user.id)
    const { data: neg, error: negError } = await admin
      .from('negociaciones')
      .select(
        `id, cliente_id, estado, valor_total_pagar, excedente_devolucion_estado,
         fuentes_pago(monto_aprobado, monto_recibido, capital_para_cierre, estado),
         viviendas!negociaciones_vivienda_id_fkey(numero, manzanas(nombre, proyectos(nombre)))`
      )
      .eq('id', negociacionId)
      .maybeSingle()

    if (negError) {
      logger.error('Error leyendo la negociación para devolver:', negError)
      return error(
        'No se pudo verificar la negociación. Intenta de nuevo.',
        500
      )
    }
    if (!neg) return error('Negociación no encontrada', 404)
    if (!ESTADOS_CON_DEVOLUCION.includes(neg.estado)) {
      return error(
        'La negociación está cerrada: ya no se puede registrar esta devolución.',
        409
      )
    }

    let pago: { estado: string; monto_excedente: number } | null = null
    if (pagoId) {
      const { data } = await admin
        .from('pagos_excedentes')
        .select('estado, monto_excedente')
        .eq('id', pagoId)
        .eq('negociacion_id', negociacionId)
        .maybeSingle()
      pago = data
      if (!pago) return error('No se encontró el pago de más', 404)
    }

    const yaRegistrada =
      'Esta devolución ya se registró o cambió. Recarga la página para ver su estado.'
    if (
      pago
        ? pago.estado !== 'pendiente'
        : neg.excedente_devolucion_estado === 'procesada'
    ) {
      return error(yaRegistrada, 409)
    }

    // El monto lo define la BD, no el formulario
    const cuenta = calcularExcedenteFuentes(
      neg.fuentes_pago.filter(f => f.estado === 'Activa'),
      neg.valor_total_pagar ?? 0
    )
    const esperado = pago ? Number(pago.monto_excedente) : cuenta.excedente
    if (esperado < 1) {
      return error('Esta negociación no tiene un excedente por devolver', 409)
    }
    if (!pago && cuenta.porRecibir >= 1) {
      return error(
        `Aún faltan ${formatCurrency(cuenta.porRecibir)} por recibir de las fuentes de pago. El excedente se devuelve cuando llegue todo el dinero.`,
        409
      )
    }
    if (Math.abs(monto - esperado) >= 1) {
      return error(
        `El monto por devolver ahora es ${formatCurrency(esperado)}. Recarga la página y vuelve a intentarlo.`,
        409
      )
    }

    // ── Comprobante: queda en la pestaña Documentos del cliente ──────────
    const nombreArchivo = `${Date.now()}.${extension}`
    const ruta = `${neg.cliente_id}/devoluciones/${negociacionId}/${nombreArchivo}`
    const { error: uploadError } = await admin.storage
      .from(BUCKET)
      .upload(ruta, Buffer.from(await archivo.arrayBuffer()), {
        contentType: archivo.type,
        upsert: false,
      })
    if (uploadError) {
      logger.error('Error subiendo el comprobante de devolución:', uploadError)
      return error('No se pudo subir el comprobante. Intenta de nuevo.', 500)
    }

    const { data: documento, error: docError } = await admin
      .from('documentos_cliente')
      .insert({
        cliente_id: neg.cliente_id,
        titulo: pago
          ? 'Comprobante Devolución Pago de Más'
          : 'Comprobante Devolución Excedente',
        descripcion: notas,
        nombre_archivo: nombreArchivo,
        nombre_original: archivo.name,
        tamano_bytes: archivo.size,
        tipo_mime: archivo.type,
        url_storage: ruta,
        subido_por: user.id,
        fecha_documento: fecha,
        es_importante: false,
        es_documento_identidad: false,
        tipo_documento: 'comprobante_devolucion_excedente',
        metadata: {
          negociacion_id: negociacionId,
          pago_excedente_id: pagoId,
          monto_devolucion: esperado,
        },
        version: 1,
        es_version_actual: true,
        estado: 'activo',
      })
      .select('id')
      .single()
    if (docError) {
      await admin.storage.from(BUCKET).remove([ruta])
      logger.error('Error registrando el documento de devolución:', docError)
      return error('No se pudo guardar el comprobante. Intenta de nuevo.', 500)
    }

    // ── Registro. La condición sobre el estado impide registrar dos veces la
    //    misma devolución aunque lleguen dos solicitudes a la vez ──────────
    const { data: actualizadas, error: updateError } = pagoId
      ? await admin
          .from('pagos_excedentes')
          .update({
            estado: 'procesado',
            fecha_procesado: `${formatDateForDB(fecha)}Z`,
            metodo_devolucion: metodo,
            numero_comprobante: numeroComprobante,
            comprobante_url: ruta,
            notas,
            procesado_por: user.id,
          })
          .eq('id', pagoId)
          .eq('estado', 'pendiente')
          .eq('monto_excedente', esperado)
          .select('id')
      : await admin
          .from('negociaciones')
          .update({
            excedente_devolucion_estado: 'procesada',
            excedente_devolucion_monto: esperado,
            excedente_devolucion_fecha: fecha,
            excedente_devolucion_metodo: metodo,
            excedente_devolucion_numero_comprobante: numeroComprobante,
            excedente_devolucion_comprobante_url: ruta,
            excedente_devolucion_notas: notas,
            excedente_devolucion_procesado_por: user.email ?? user.id,
            excedente_devolucion_procesado_en: new Date().toISOString(),
          })
          .eq('id', negociacionId)
          .or(
            'excedente_devolucion_estado.is.null,excedente_devolucion_estado.neq.procesada'
          )
          .select('id')

    if (updateError || !actualizadas?.length) {
      await Promise.all([
        admin.from('documentos_cliente').delete().eq('id', documento.id),
        admin.storage.from(BUCKET).remove([ruta]),
      ])
      if (!updateError) return error(yaRegistrada, 409)
      logger.error('Error registrando la devolución:', updateError)
      return error('No se pudo registrar la devolución', 500)
    }

    // ── Historial del cliente. Si falla no se deshace la devolución ──────
    const { data: perfil } = await admin
      .from('usuarios')
      .select('nombres, apellidos')
      .eq('id', user.id)
      .maybeSingle()
    const manzana = neg.viviendas?.manzanas
    const { error: auditError } = await admin.from('audit_log').insert({
      tabla: 'negociaciones',
      accion: 'UPDATE',
      registro_id: negociacionId,
      modulo: 'excedente_devolucion_procesada',
      usuario_id: user.id,
      usuario_email: user.email ?? '',
      metadata: {
        cliente_id: neg.cliente_id,
        origen: pago ? 'pago_de_mas' : 'fuentes',
        pago_excedente_id: pagoId,
        monto_devuelto: esperado,
        metodo_devolucion: metodo,
        numero_comprobante: numeroComprobante,
        fecha_devolucion: fecha,
        notas_cierre: notas,
        procesado_por: perfil
          ? `${perfil.nombres} ${perfil.apellidos}`.trim()
          : (user.email ?? user.id),
        vivienda_numero: neg.viviendas?.numero ?? null,
        manzana_nombre: manzana?.nombre ?? null,
        proyecto_nombre: manzana?.proyectos?.nombre ?? null,
        comprobante_path: ruta,
      },
    })
    if (auditError) {
      logger.error('Error guardando la devolución en el historial:', auditError)
    }

    return NextResponse.json({ ok: true, comprobante_path: ruta })
  } catch (err) {
    logger.error('Error inesperado registrando la devolución:', err)
    return error('Error interno del servidor', 500)
  }
}
