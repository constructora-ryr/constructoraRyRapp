'use client'

import { formatDateCompact } from '@/lib/utils/date.utils'
import type { PeriodoCredito } from '@/modules/fuentes-pago/types'
import { formatCOP } from '@/shared/components/list-page'
import { cn } from '@/shared/utils/helpers'

interface TablaAmortizacionProps {
  periodos: PeriodoCredito[]
}

/** Color del cuadro de cada estado (el texto siempre lo nombra) */
const COLOR_ESTADO: Record<PeriodoCredito['estado_periodo'], string> = {
  Cubierto: 'bg-emerald-600',
  'En curso': 'bg-amber-500',
  Atrasado: 'bg-[#c62828]',
  Futuro: 'bg-slate-300 dark:bg-slate-600',
}

function Estado({ periodo }: { periodo: PeriodoCredito }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 text-sm font-semibold',
        periodo.estado_periodo === 'Atrasado'
          ? 'text-[#c62828] dark:text-red-400'
          : 'text-slate-700 dark:text-slate-200'
      )}
    >
      <span
        aria-hidden
        className={cn(
          'h-3 w-3 flex-shrink-0 rounded-[3px]',
          COLOR_ESTADO[periodo.estado_periodo] ?? COLOR_ESTADO.Futuro
        )}
      />
      {periodo.estado_periodo}
    </span>
  )
}

const atraso = (dias: number) =>
  `${dias} ${dias === 1 ? 'día' : 'días'} de atraso`

export function TablaAmortizacion({ periodos }: TablaAmortizacionProps) {
  const hayAtrasados = periodos.some(p => p.estado_periodo === 'Atrasado')

  return (
    <div className='space-y-4'>
      {hayAtrasados ? (
        <p className='text-sm leading-relaxed text-slate-700 dark:text-slate-300'>
          <strong className='text-[#c62828] dark:text-red-400'>
            Hay cuotas atrasadas.
          </strong>{' '}
          Registra un abono para cubrir el déficit. La mora es una sugerencia
          que puedes incluir al registrarlo.
        </p>
      ) : null}

      {/* Celular: una fila por cuota */}
      <ul className='divide-y divide-slate-200 dark:divide-slate-700/60 md:hidden'>
        {periodos.map(p => (
          <li key={p.id} className='py-3'>
            <div className='flex items-baseline justify-between gap-3'>
              <p className='text-[15px] font-semibold text-slate-900 dark:text-white'>
                Cuota {p.numero_cuota}
              </p>
              <p className='text-[15px] font-bold tabular-nums text-slate-900 dark:text-white'>
                {formatCOP(p.valor_cuota)}
              </p>
            </div>
            <div className='mt-0.5 flex items-baseline justify-between gap-3 text-sm text-slate-600 dark:text-slate-300'>
              <span>Vence {formatDateCompact(p.fecha_vencimiento)}</span>
              <Estado periodo={p} />
            </div>
            <p className='mt-0.5 text-sm tabular-nums text-slate-600 dark:text-slate-400'>
              Capital aplicado {formatCOP(p.capital_aplicado)}
              {p.deficit > 0 ? `, déficit ${formatCOP(p.deficit)}` : ''}
              {p.mora_sugerida > 0
                ? `, mora sugerida ${formatCOP(p.mora_sugerida)}`
                : ''}
              {p.dias_atraso > 0 ? `, ${atraso(p.dias_atraso)}` : ''}
            </p>
          </li>
        ))}
      </ul>

      <div className='hidden overflow-x-auto rounded-xl ring-1 ring-slate-200 dark:ring-slate-700/60 md:block'>
        <table className='w-full text-sm tabular-nums'>
          <thead className='bg-zinc-900 text-white/80'>
            <tr className='[&>th]:whitespace-nowrap [&>th]:px-4 [&>th]:py-3 [&>th]:font-semibold'>
              <th className='text-left'>N.º</th>
              <th className='text-left'>Vencimiento</th>
              <th className='text-right'>Valor cuota</th>
              <th className='text-right'>Capital aplicado</th>
              <th className='text-right'>Déficit</th>
              <th className='text-right'>Mora sugerida</th>
              <th className='text-left'>Estado</th>
            </tr>
          </thead>
          <tbody className='divide-y divide-slate-200 text-slate-700 dark:divide-slate-700/60 dark:text-slate-300'>
            {periodos.map(p => (
              <tr
                key={p.id}
                className={cn(
                  '[&>td]:px-4 [&>td]:py-3',
                  p.estado_periodo === 'Atrasado' &&
                    'bg-red-50 dark:bg-red-950/30'
                )}
              >
                <td className='font-semibold text-slate-900 dark:text-white'>
                  {p.numero_cuota}
                </td>
                <td>
                  {formatDateCompact(p.fecha_vencimiento)}
                  {p.dias_atraso > 0 ? (
                    <span className='block text-[#c62828] dark:text-red-400'>
                      {atraso(p.dias_atraso)}
                    </span>
                  ) : null}
                </td>
                <td className='text-right font-semibold text-slate-900 dark:text-white'>
                  {formatCOP(p.valor_cuota)}
                </td>
                <td className='text-right'>{formatCOP(p.capital_aplicado)}</td>
                <td
                  className={cn(
                    'text-right',
                    p.deficit > 0 &&
                      'font-semibold text-[#c62828] dark:text-red-400'
                  )}
                >
                  {formatCOP(p.deficit)}
                </td>
                <td className='text-right'>{formatCOP(p.mora_sugerida)}</td>
                <td>
                  <Estado periodo={p} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
