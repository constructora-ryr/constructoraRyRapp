import { NextRequest, NextResponse } from 'next/server'

import { isAdmin } from '@/lib/auth/server'
import { adminComo } from '@/lib/supabase/admin'
import { createRouteClient } from '@/lib/supabase/server-route'
import { logger } from '@/lib/utils/logger'
import {
  ESTADOS_CON_DEVOLUCION,
  MOTIVOS_ANULAR_DEVOLUCION,
} from '@/modules/abonos/utils/devolucion-excedente'

const error = (mensaje: string, status: number) =>
  NextResponse.json({ error: mensaje }, { status })

/**
 * PATCH /api/negociaciones/anular-devolucion-excedente
 * Body: { negociacion_id, pago_excedente_id?, motivo_categoria, motivo_detalle? }
 *
 * Deshace una devolución registrada por error (solo administradores): el
 * dinero vuelve a quedar por devolver. El comprobante no se borra, se marca
 * como anulado; los datos y el motivo quedan en el historial.
 */
export async function PATCH(request: NextRequest) {
  try {
    const supabase = await createRouteClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()
    if (authError || !user) return error('No autenticado', 401)
    if (!(await isAdmin())) {
      return error('Solo el Administrador puede anular una devolución', 403)
    }

    const cuerpo = await request.json().catch(() => null)
    const negociacionId = cuerpo?.negociacion_id
    const pagoId = cuerpo?.pago_excedente_id ?? null
    const motivo = cuerpo?.motivo_categoria
    const detalle =
      typeof cuerpo?.motivo_detalle === 'string'
        ? cuerpo.motivo_detalle.trim().slice(0, 300) || null
        : null
    if (typeof negociacionId !== 'string' || !negociacionId) {
      return error('Falta la negociación', 400)
    }
    if (!MOTIVOS_ANULAR_DEVOLUCION.includes(motivo)) {
      return error('Elige el motivo de la anulación', 400)
    }
    if (motivo === 'Otro' && !detalle) {
      return error('Describe el motivo de la anulación', 400)
    }

    const admin = adminComo(user.id)
    const [{ data: neg }, { data: pago }, { data: perfil }] = await Promise.all(
      [
        admin
          .from('negociaciones')
          .select(
            `id, cliente_id, estado, excedente_devolucion_estado, excedente_devolucion_monto,
             excedente_devolucion_fecha, excedente_devolucion_metodo,
             excedente_devolucion_numero_comprobante, excedente_devolucion_comprobante_url,
             excedente_devolucion_notas, excedente_devolucion_procesado_por,
             excedente_devolucion_procesado_en,
             viviendas!negociaciones_vivienda_id_fkey(numero, manzanas(nombre, proyectos(nombre)))`
          )
          .eq('id', negociacionId)
          .maybeSingle(),
        pagoId
          ? admin
              .from('pagos_excedentes')
              .select('*')
              .eq('id', pagoId)
              .eq('negociacion_id', negociacionId)
              .maybeSingle()
          : Promise.resolve({ data: null }),
        admin
          .from('usuarios')
          .select('nombres, apellidos')
          .eq('id', user.id)
          .maybeSingle(),
      ]
    )
    if (!neg || (pagoId && !pago)) return error('Devolución no encontrada', 404)
    if (!ESTADOS_CON_DEVOLUCION.includes(neg.estado)) {
      return error(
        'La negociación está cerrada: esta devolución ya no se puede anular.',
        409
      )
    }
    const yaAnulada =
      'Esta devolución ya no está registrada. Recarga la página para ver su estado.'
    if (
      pago
        ? pago.estado !== 'procesado'
        : neg.excedente_devolucion_estado !== 'procesada'
    ) {
      return error(yaAnulada, 409)
    }

    const anterior = pago
      ? {
          monto: pago.monto_excedente,
          fecha: pago.fecha_procesado?.slice(0, 10) ?? null,
          metodo: pago.metodo_devolucion,
          numero: pago.numero_comprobante,
          comprobante: pago.comprobante_url,
          notas: pago.notas,
        }
      : {
          monto: neg.excedente_devolucion_monto,
          fecha: neg.excedente_devolucion_fecha,
          metodo: neg.excedente_devolucion_metodo,
          numero: neg.excedente_devolucion_numero_comprobante,
          comprobante: neg.excedente_devolucion_comprobante_url,
          notas: neg.excedente_devolucion_notas,
        }

    // La condición sobre el estado evita anular dos veces
    const { data: anuladas, error: updateError } = pagoId
      ? await admin
          .from('pagos_excedentes')
          .update({
            estado: 'pendiente',
            fecha_procesado: null,
            metodo_devolucion: null,
            numero_comprobante: null,
            comprobante_url: null,
            notas: null,
            procesado_por: null,
          })
          .eq('id', pagoId)
          .eq('estado', 'procesado')
          .select('id')
      : await admin
          .from('negociaciones')
          .update({
            excedente_devolucion_estado: null,
            excedente_devolucion_monto: null,
            excedente_devolucion_fecha: null,
            excedente_devolucion_metodo: null,
            excedente_devolucion_numero_comprobante: null,
            excedente_devolucion_comprobante_url: null,
            excedente_devolucion_notas: null,
            excedente_devolucion_procesado_por: null,
            excedente_devolucion_procesado_en: null,
          })
          .eq('id', negociacionId)
          .eq('excedente_devolucion_estado', 'procesada')
          .select('id')

    if (updateError) {
      logger.error('Error anulando la devolución:', updateError)
      return error('No se pudo anular la devolución', 500)
    }
    if (!anuladas?.length) return error(yaAnulada, 409)

    // Lo que sigue deja el rastro; si falla, la anulación ya es válida
    if (anterior.comprobante) {
      const { error: docError } = await admin
        .from('documentos_cliente')
        .update({ titulo: 'Comprobante de Devolución ANULADA' })
        .eq('cliente_id', neg.cliente_id)
        .eq('url_storage', anterior.comprobante)
      if (docError) logger.error('Error marcando el comprobante:', docError)
    }

    const manzana = neg.viviendas?.manzanas
    const { error: auditError } = await admin.from('audit_log').insert({
      tabla: 'negociaciones',
      accion: 'UPDATE',
      registro_id: negociacionId,
      modulo: 'excedente_devolucion_anulada',
      usuario_id: user.id,
      usuario_email: user.email ?? '',
      metadata: {
        cliente_id: neg.cliente_id,
        origen: pago ? 'pago_de_mas' : 'fuentes',
        pago_excedente_id: pagoId,
        monto_devuelto: anterior.monto,
        metodo_devolucion: anterior.metodo,
        numero_comprobante: anterior.numero,
        fecha_devolucion: anterior.fecha,
        notas_cierre: anterior.notas,
        comprobante_path: anterior.comprobante,
        motivo_categoria: motivo,
        motivo_detalle: detalle,
        anulado_por: perfil
          ? `${perfil.nombres} ${perfil.apellidos}`.trim()
          : (user.email ?? user.id),
        vivienda_numero: neg.viviendas?.numero ?? null,
        manzana_nombre: manzana?.nombre ?? null,
        proyecto_nombre: manzana?.proyectos?.nombre ?? null,
      },
    })
    if (auditError) {
      logger.error('Error guardando la anulación en el historial:', auditError)
    }

    return NextResponse.json({ ok: true })
  } catch (err) {
    logger.error('Error inesperado anulando la devolución:', err)
    return error('Error interno del servidor', 500)
  }
}
