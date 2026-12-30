'use client'

import {
  AlertTriangle,
  ArrowDownToLine,
  Ban,
  CheckCircle2,
  Clock,
  Eye,
} from 'lucide-react'

import { formatDateForDisplay } from '@/lib/utils/date.utils'
import { formatCOP } from '@/shared/components/list-page'

import { AvisoNegociacion } from './AvisoNegociacion'

interface ExcedenteDevolucionBannersProps {
  diferencia: number
  estado: 'pendiente' | 'procesada' | null | undefined
  monto: number | null | undefined
  fecha: string | null | undefined
  /** undefined = no tiene comprobante */
  onVerComprobante?: () => void
  /** Lo que las fuentes aún no han girado */
  porRecibir: number
  puedeRegistrar: boolean
  onRegistrar: () => void
  /** undefined = no puede anular */
  onAnular?: () => void
}

/**
 * Excedente de las fuentes: esperando el dinero (sin acción), listo para
 * devolver, devuelto, o devuelto pero sin cuadrar con los valores actuales.
 */
export function ExcedenteDevolucionBanners({
  diferencia,
  estado,
  monto,
  fecha,
  onVerComprobante,
  porRecibir,
  puedeRegistrar,
  onRegistrar,
  onAnular,
}: ExcedenteDevolucionBannersProps) {
  const excedente = Math.max(0, -diferencia)

  if (estado === 'procesada') {
    const devuelto = monto ?? excedente
    const verComprobante = onVerComprobante
      ? { label: 'Ver comprobante', icon: Eye, onClick: onVerComprobante }
      : undefined
    const anular = onAnular
      ? { label: 'Anular', icon: Ban, onClick: onAnular }
      : undefined

    // Un descuento o un ajuste posterior deja la devolución sin cuadrar
    if (Math.abs(devuelto - excedente) >= 1) {
      return (
        <AvisoNegociacion
          tono='ambar'
          icon={AlertTriangle}
          titulo='El excedente cambió después de devolverlo'
          texto={`Se le devolvieron ${formatCOP(devuelto)} al cliente, pero con los valores actuales el excedente es ${formatCOP(excedente)}. ${
            excedente > devuelto
              ? `Faltaría devolverle ${formatCOP(excedente - devuelto)}.`
              : `Se le habrían devuelto ${formatCOP(devuelto - excedente)} de más.`
          } Revisa el descuento y las fuentes de pago.`}
          accion={verComprobante}
          secundaria={anular}
        />
      )
    }
    // Un abono anulado o devoluciones registradas antes de esta regla
    if (porRecibir >= 1) {
      return (
        <AvisoNegociacion
          tono='ambar'
          icon={AlertTriangle}
          titulo={`Se devolvieron ${formatCOP(devuelto)} y aún falta dinero por recibir`}
          texto={`Faltan ${formatCOP(porRecibir)} de las fuentes de pago. El excedente se devuelve cuando llega todo: si se registró por error, anúlalo.`}
          accion={verComprobante}
          secundaria={anular}
        />
      )
    }

    return (
      <AvisoNegociacion
        tono='verde'
        icon={CheckCircle2}
        titulo={`Excedente devuelto — ${formatCOP(devuelto)}`}
        texto={`Se le devolvió al cliente${fecha ? ` el ${formatDateForDisplay(fecha)}` : ''}.`}
        accion={verComprobante}
        secundaria={anular}
      />
    )
  }

  if (excedente < 1) return null

  if (porRecibir >= 1) {
    return (
      <AvisoNegociacion
        tono='ambar'
        icon={Clock}
        titulo={`Al final se le devuelven ${formatCOP(excedente)} al cliente`}
        texto={`Las fuentes de pago suman más de lo que cuesta la vivienda. Podrás registrar la devolución cuando lleguen los ${formatCOP(porRecibir)} que faltan por recibir.`}
      />
    )
  }

  return (
    <AvisoNegociacion
      tono='ambar'
      icon={ArrowDownToLine}
      titulo={`Hay que devolverle ${formatCOP(excedente)} al cliente`}
      texto='Ya se recibió todo el dinero y las fuentes de pago suman más de lo que cuesta la vivienda.'
      accion={
        puedeRegistrar
          ? { label: 'Registrar devolución', onClick: onRegistrar }
          : undefined
      }
    />
  )
}
