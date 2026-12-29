'use client'

import { formatCOP } from '@/shared/components/list-page'
import { getLabelsContextuales } from '@/shared/constants/fuentes-pago.constants'
import { cn } from '@/shared/utils/helpers'

import type { FuentePagoConAbonos } from '../../types'

function Cifra({
  etiqueta,
  valor,
  destacada = false,
}: {
  etiqueta: string
  valor: string
  destacada?: boolean
}) {
  return (
    <div className='min-w-0'>
      <dt className='text-[13px] leading-snug text-slate-600 dark:text-slate-400'>
        {etiqueta}
      </dt>
      <dd
        className={cn(
          'text-[13px] tabular-nums sm:text-sm',
          destacada
            ? 'font-bold text-slate-900 dark:text-white'
            : 'font-semibold text-slate-700 dark:text-slate-300'
        )}
      >
        {valor}
      </dd>
    </div>
  )
}

/**
 * Cómo está la fuente y cómo queda con este pago: las cifras y la barra se
 * mueven mientras se escribe el monto.
 */
export function EstadoFuente({
  fuente,
  montoNum,
  saldoPendiente,
  saldoDespues,
}: {
  fuente: FuentePagoConAbonos
  montoNum: number
  saldoPendiente: number
  saldoDespues: number
}) {
  const labels = getLabelsContextuales(fuente.tipo)
  const total = fuente.monto_aprobado ?? 0
  const recibido = fuente.monto_recibido ?? 0
  const pct = (v: number) => (total > 0 ? Math.min((v / total) * 100, 100) : 0)
  const antes = pct(recibido)
  const despues = pct(recibido + Math.min(montoNum, saldoPendiente))

  return (
    <div className='rounded-lg bg-slate-50 px-3 py-3 dark:bg-slate-800/60'>
      <dl className='grid grid-cols-[repeat(3,auto)] justify-between gap-x-3'>
        <Cifra etiqueta={labels.montoLabel} valor={formatCOP(total)} />
        <Cifra etiqueta={labels.recibidoLabel} valor={formatCOP(recibido)} />
        <Cifra etiqueta='Saldo' valor={formatCOP(saldoPendiente)} destacada />
      </dl>
      <div
        aria-hidden
        className='relative mt-2.5 h-2 overflow-hidden rounded-[4px] bg-slate-200 dark:bg-slate-700'
      >
        <div
          className='absolute inset-y-0 left-0 bg-emerald-300 transition-[width] dark:bg-emerald-500/50'
          style={{ width: `${despues}%` }}
        />
        <div
          className='absolute inset-y-0 left-0 bg-emerald-600 dark:bg-emerald-500'
          style={{ width: `${antes}%` }}
        />
      </div>
      <p
        aria-live='polite'
        className='mt-1.5 flex flex-wrap justify-between gap-x-3 text-[13px] tabular-nums text-slate-600 dark:text-slate-400'
      >
        <span>
          {montoNum > 0
            ? `${antes.toFixed(0)} % → ${despues.toFixed(0)} % con este pago`
            : `${antes.toFixed(0)} % recibido`}
        </span>
        {montoNum > 0 ? (
          <span
            className={cn(
              'font-semibold',
              saldoDespues > 0
                ? 'text-slate-900 dark:text-white'
                : 'text-emerald-700 dark:text-emerald-400'
            )}
          >
            {saldoDespues > 0
              ? `Queda debiendo ${formatCOP(saldoDespues)}`
              : 'Queda pagada al 100 %'}
          </span>
        ) : null}
      </p>
    </div>
  )
}
