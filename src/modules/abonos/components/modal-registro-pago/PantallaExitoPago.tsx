'use client'

import { useState } from 'react'

import { Check, Download, Loader2 } from 'lucide-react'

import { formatDateCompact } from '@/lib/utils/date.utils'
import {
  BotonPrincipal,
  BotonSecundario,
  formatCOP,
} from '@/shared/components/list-page'

import { formatearNumeroRecibo } from '../../utils/formato-recibo'

import { modalAbonoStyles as s } from './ModalRegistroPago.styles'
import type { AbonoRegistrado } from './useModalRegistroPago'

interface PantallaExitoPagoProps {
  abono: AbonoRegistrado
  esDesembolso: boolean
  fuenteTipo: string
  onDescargarRecibo?: () => Promise<void>
  onCerrar: () => void
}

function Fila({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div className='flex items-baseline justify-between gap-4 py-2 text-sm'>
      <dt className='text-slate-600 dark:text-slate-400'>{etiqueta}</dt>
      <dd className='text-right font-semibold tabular-nums text-slate-900 dark:text-white'>
        {valor}
      </dd>
    </div>
  )
}

export function PantallaExitoPago({
  abono,
  esDesembolso,
  fuenteTipo,
  onDescargarRecibo,
  onCerrar,
}: PantallaExitoPagoProps) {
  const [descargando, setDescargando] = useState(false)

  const descargar = async () => {
    if (!onDescargarRecibo) return
    setDescargando(true)
    try {
      await onDescargarRecibo()
    } finally {
      setDescargando(false)
    }
  }

  return (
    <>
      <div className='min-h-0 flex-1 overflow-y-auto px-5 pb-4 pt-5'>
        <span className='flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 text-white'>
          <Check aria-hidden className='h-6 w-6' strokeWidth={2.5} />
        </span>
        <h3 className='mt-3 font-[family-name:var(--font-jakarta)] text-base font-bold text-slate-900 dark:text-white'>
          {esDesembolso ? 'Desembolso registrado' : 'Abono registrado'}
        </h3>
        <p className='font-[family-name:var(--font-jakarta)] text-[28px] font-bold tabular-nums leading-tight tracking-tight text-slate-900 dark:text-white'>
          {formatCOP(abono.monto)}
        </p>

        <dl className='mt-3 divide-y divide-slate-200 border-t border-slate-200 dark:divide-slate-700/60 dark:border-slate-700/60'>
          <Fila
            etiqueta='Recibo'
            valor={formatearNumeroRecibo(abono.numero_recibo)}
          />
          <Fila etiqueta='Fuente' valor={fuenteTipo} />
          <Fila etiqueta='Método' valor={abono.metodo_pago} />
          <Fila etiqueta='Fecha' valor={formatDateCompact(abono.fecha_abono)} />
          {abono.saldoFuente != null ? (
            <Fila
              etiqueta='Saldo de la fuente'
              valor={
                abono.saldoFuente > 0
                  ? formatCOP(abono.saldoFuente)
                  : 'Pagada al 100 %'
              }
            />
          ) : null}
        </dl>
        {onDescargarRecibo ? null : (
          <p className={s.ayuda}>
            El recibo PDF está disponible en el historial de abonos.
          </p>
        )}
      </div>

      <div className={s.pie}>
        {onDescargarRecibo ? (
          <>
            <BotonSecundario onClick={onCerrar}>Listo</BotonSecundario>
            <BotonPrincipal
              variante='marca'
              icon={descargando ? Loader2 : Download}
              cargando={descargando}
              onClick={descargar}
            >
              Descargar recibo
            </BotonPrincipal>
          </>
        ) : (
          <BotonPrincipal variante='marca' onClick={onCerrar}>
            Listo
          </BotonPrincipal>
        )}
      </div>
    </>
  )
}
