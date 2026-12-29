import { CheckCircle2 } from 'lucide-react'

import { cn } from '@/shared/utils/helpers'

import { formatCOP } from './PagoProgreso'

interface PagoListaProps {
  /** Valor total a pagar */
  valorTotal: number
  /** Lo que falta por pagar */
  saldo: number
  /** Avance 0-100 */
  porcentaje: number
}

/**
 * Pago en las listas de marca: siempre cifra + avance, barra y explicación,
 * para que las filas pagadas y las pendientes se lean en las mismas líneas.
 */
export function PagoLista({ valorTotal, saldo, porcentaje }: PagoListaProps) {
  const pagado = saldo <= 0 && valorTotal > 0
  const pct = pagado ? 100 : Math.max(0, Math.min(porcentaje, 99))

  return (
    <span className='block w-full min-w-[170px]'>
      <span className='flex items-baseline justify-between gap-3'>
        <span className='text-sm font-semibold tabular-nums text-slate-900 dark:text-white'>
          {formatCOP(pagado ? valorTotal : saldo)}
        </span>
        <span
          className={cn(
            'inline-flex items-center gap-1 self-center text-[13px] font-bold tabular-nums',
            pagado
              ? 'text-emerald-700 dark:text-emerald-400'
              : 'text-amber-700 dark:text-amber-400'
          )}
        >
          {pagado ? (
            <CheckCircle2 className='h-[18px] w-[18px] fill-emerald-500 text-white dark:text-slate-900' />
          ) : null}
          {pagado ? 'Pagado' : `${pct}%`}
        </span>
      </span>
      <span
        aria-hidden
        className='mt-1.5 block h-2 overflow-hidden rounded-[4px] bg-slate-200 dark:bg-slate-700'
      >
        <span
          className={cn(
            'block h-full rounded-[4px] bg-gradient-to-r',
            pagado
              ? 'from-emerald-500 to-green-600'
              : 'from-amber-400 to-orange-500'
          )}
          style={{ width: `${pct}%` }}
        />
      </span>
      <span className='mt-1 block text-xs tabular-nums text-slate-600 dark:text-slate-400'>
        {pagado ? 'valor total' : `por pagar de ${formatCOP(valorTotal)}`}
      </span>
    </span>
  )
}
