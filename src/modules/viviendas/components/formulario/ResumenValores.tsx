/**
 * Desglose del valor de la vivienda: base + gastos notariales + recargo =
 * total. Se usa en el paso financiero y en el resumen final.
 */

'use client'

import { AlertTriangle } from 'lucide-react'

import type { ResumenFinanciero } from '../../types'
import { formatCurrency } from '../../utils'

export function ResumenValores({
  resumen,
  errorConfiguracion = false,
}: {
  resumen: ResumenFinanciero
  errorConfiguracion?: boolean
}) {
  const filas = [
    { etiqueta: 'Valor base', valor: resumen.valor_base, signo: '' },
    {
      etiqueta: 'Gastos notariales',
      valor: resumen.gastos_notariales,
      signo: '+',
    },
    ...(resumen.recargo_esquinera > 0
      ? [
          {
            etiqueta: 'Recargo esquinera',
            valor: resumen.recargo_esquinera,
            signo: '+',
          },
        ]
      : []),
  ]

  return (
    <div className='rounded-lg bg-slate-100 px-4 py-3 dark:bg-slate-700/50'>
      <dl className='space-y-1.5'>
        {filas.map(f => (
          <div
            key={f.etiqueta}
            className='flex items-baseline justify-between gap-3 text-sm'
          >
            <dt className='text-slate-700 dark:text-slate-300'>{f.etiqueta}</dt>
            <dd className='whitespace-nowrap font-medium tabular-nums text-slate-900 dark:text-white'>
              {f.signo} {formatCurrency(f.valor)}
            </dd>
          </div>
        ))}
        <div className='flex items-baseline justify-between gap-3 border-t border-slate-300 pt-2 dark:border-slate-600'>
          <dt className='text-sm font-semibold text-slate-900 dark:text-white'>
            Valor total
          </dt>
          <dd className='whitespace-nowrap font-[family-name:var(--font-jakarta)] text-lg font-bold tabular-nums tracking-tight text-slate-900 dark:text-white'>
            {formatCurrency(resumen.valor_total)}
          </dd>
        </div>
      </dl>
      {errorConfiguracion ? (
        <p className='mt-2 flex items-start gap-1.5 text-[13px] leading-snug text-amber-800 dark:text-amber-300'>
          <AlertTriangle className='mt-px h-4 w-4 flex-shrink-0' aria-hidden />
          No se pudo cargar la configuración de gastos o recargos. Recarga la
          página antes de guardar.
        </p>
      ) : null}
    </div>
  )
}
