/**
 * Trae de la base de datos todo lo del estado de cuenta en el momento de
 * emitirlo, para que no salga con datos viejos de la pantalla.
 */

import { supabase } from '@/lib/supabase/client'
import { logger } from '@/lib/utils/logger'
import { formatNombreCompleto, toTitleCase } from '@/lib/utils/string.utils'
import { fuentesPagoService } from '@/modules/clientes/services/fuentes-pago.service'
import { getPeriodosCredito } from '@/modules/fuentes-pago/services/cuotas-credito.service'
import { esCreditoConstructora } from '@/shared/constants/fuentes-pago.constants'

import type { DatosCuenta } from './armar-estado-cuenta'

export async function consultarEstadoCuenta(
  negociacionId: string
): Promise<DatosCuenta> {
  const [negociacion, abonos, fuentes] = await Promise.all([
    supabase
      .from('negociaciones')
      .select(
        `estado, valor_total_pagar, valor_total,
         excedente_devolucion_estado, excedente_devolucion_monto, excedente_devolucion_fecha,
         clientes!negociaciones_cliente_id_fkey(nombres, apellidos, tipo_documento, numero_documento),
         viviendas!negociaciones_vivienda_id_fkey(numero, manzanas(nombre, proyectos(nombre)))`
      )
      .eq('id', negociacionId)
      .single(),
    supabase
      .from('abonos_historial')
      .select(
        'numero_recibo, fecha_abono, monto, mora_incluida, metodo_pago, numero_referencia, fuente_pago_id'
      )
      .eq('negociacion_id', negociacionId)
      .eq('estado', 'Activo')
      .order('fecha_abono')
      .order('fecha_creacion'),
    fuentesPagoService.obtenerFuentesPagoNegociacion(negociacionId),
  ])

  const credito = fuentes.find(f => esCreditoConstructora(f.tipo))
  const periodos = credito ? await getPeriodosCredito(credito.id) : null

  const fallo = negociacion.error ?? abonos.error ?? periodos?.error
  const neg = negociacion.data
  if (fallo || !neg) {
    logger.error('Error consultando el estado de cuenta:', fallo)
    throw new Error('No se pudieron consultar los datos. Intenta de nuevo.')
  }

  const manzana = neg.viviendas?.manzanas
  return {
    estadoNegociacion: neg.estado,
    valorVivienda: neg.valor_total_pagar ?? neg.valor_total ?? 0,
    cliente: {
      nombre: formatNombreCompleto(
        `${neg.clientes?.nombres ?? ''} ${neg.clientes?.apellidos ?? ''}`
      ),
      tipoDocumento: neg.clientes?.tipo_documento,
      documento: neg.clientes?.numero_documento ?? '',
    },
    casa: `${manzana?.nombre ? `Manzana ${manzana.nombre}, ` : ''}Casa ${neg.viviendas?.numero ?? ''}`,
    proyecto: toTitleCase(manzana?.proyectos?.nombre ?? ''),
    fuentes,
    abonos: abonos.data ?? [],
    periodos: periodos?.data ?? [],
    devolucion:
      neg.excedente_devolucion_estado === 'procesada'
        ? {
            monto: neg.excedente_devolucion_monto ?? 0,
            fecha: neg.excedente_devolucion_fecha,
          }
        : null,
  }
}
