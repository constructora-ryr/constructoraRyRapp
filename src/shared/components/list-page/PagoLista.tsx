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
 * Pago en las listas de marca. Pagado: solo la cifra y el visto. Pendiente:
 * saldo, avance y barra, para que quien debe resalte entre los que ya pagaron.
 */
export function PagoLista({ valorTotal, saldo, porcentaje }: PagoListaProps) {
  const pagado = saldo <= 0 && valorTotal > 0
  const pct = Math.max(0, Math.min(porcentaje, 99))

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
          {pagado ? <CheckCircle2 aria-hidden className='h-4 w-4' /> : null}
          {pagado ? 'Pagado' : `${pct}%`}
        </span>
      </span>
      {pagado ? null : (
        <>
          <span
            aria-hidden
            className='mt-1.5 block h-2 overflow-hidden rounded-[4px] bg-slate-200 dark:bg-slate-700'
          >
            <span
              className='block h-full rounded-[4px] bg-gradient-to-r from-amber-400 to-orange-500'
              style={{ width: `${pct}%` }}
            />
          </span>
          <span className='mt-1 block text-xs tabular-nums text-slate-600 dark:text-slate-400'>
            por pagar de {formatCOP(valorTotal)}
          </span>
        </>
      )}
    </span>
  )
}
