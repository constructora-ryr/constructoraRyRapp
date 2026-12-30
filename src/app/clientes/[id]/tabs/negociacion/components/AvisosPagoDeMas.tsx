'use client'

import {
  AlertTriangle,
  ArrowDownToLine,
  Ban,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react'

import { formatDateForDisplay } from '@/lib/utils/date.utils'
import type { PagoExcedente } from '@/modules/abonos/hooks/usePagosExcedentes'
import { rutaComprobanteDevolucion } from '@/modules/abonos/utils/devolucion-excedente'
import { formatCOP } from '@/shared/components/list-page'

import { AvisoNegociacion } from './AvisoNegociacion'

/**
 * Pagos en los que el cliente abonó más de lo que debía: los que hay que
 * devolver y los ya devueltos. Los anulados (el pago cambió) no se muestran.
 */
export function AvisosPagoDeMas({
  pagos,
  puedeRegistrar,
  onRegistrar,
  onAnular,
}: {
  pagos: PagoExcedente[]
  /** false con la negociación cerrada */
  puedeRegistrar: boolean
  onRegistrar: (pago: PagoExcedente) => void
  onAnular: (pago: PagoExcedente) => void
}) {
  return pagos.map(p => {
    const fuente = p.fuente_tipo ? ` en ${p.fuente_tipo}` : ''
    if (p.estado === 'pendiente') {
      return (
        <AvisoNegociacion
          key={p.id}
          tono='ambar'
          icon={ArrowDownToLine}
          titulo={`El cliente pagó ${formatCOP(p.monto_excedente)} de más`}
          texto={`Debía ${formatCOP(p.monto_esperado)}${fuente} y pagó ${formatCOP(p.monto_pagado)}. La diferencia se le devuelve.`}
          accion={
            puedeRegistrar
              ? {
                  label: 'Registrar devolución',
                  onClick: () => onRegistrar(p),
                }
              : undefined
          }
        />
      )
    }
    if (p.estado !== 'procesado') return null
    return (
      <AvisoNegociacion
        key={p.id}
        tono={p.comprobante_url ? 'verde' : 'ambar'}
        icon={p.comprobante_url ? CheckCircle2 : AlertTriangle}
        titulo={`Pago de más devuelto — ${formatCOP(p.monto_excedente)}`}
        texto={[
          `Se le devolvió al cliente${p.fecha_procesado ? ` el ${formatDateForDisplay(p.fecha_procesado)}` : ''}${p.metodo_devolucion ? ` (${p.metodo_devolucion.toLowerCase()})` : ''}.`,
          p.comprobante_url ? null : 'No tiene comprobante adjunto.',
        ]
          .filter(Boolean)
          .join(' ')}
        accion={
          p.comprobante_url
            ? {
                label: 'Ver comprobante',
                icon: ExternalLink,
                href: rutaComprobanteDevolucion(p.comprobante_url),
              }
            : undefined
        }
        secundaria={
          puedeRegistrar
            ? { label: 'Anular', icon: Ban, onClick: () => onAnular(p) }
            : undefined
        }
      />
    )
  })
}
