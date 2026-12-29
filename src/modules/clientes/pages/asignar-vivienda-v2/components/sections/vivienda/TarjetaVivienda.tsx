/**
 * Casa elegida: código, proyecto, desglose del valor (base, notariales,
 * esquinera, descuento) y el total que el cliente debe cubrir.
 */

'use client'

import { motion } from 'framer-motion'

import { formatCurrency } from '@/lib/utils/format.utils'
import type { ViviendaDetalle } from '@/modules/clientes/components/asignar-vivienda/types'
import { PlacaCasa } from '@/shared/components/list-page'

function Fila({
  etiqueta,
  valor,
  tono = 'normal',
}: {
  etiqueta: string
  valor: string
  tono?: 'normal' | 'descuento'
}) {
  return (
    <div className='flex items-center justify-between gap-3 text-sm'>
      <span className='text-slate-700 dark:text-slate-300'>{etiqueta}</span>
      <span
        className={
          tono === 'descuento'
            ? 'font-medium tabular-nums text-emerald-700 dark:text-emerald-400'
            : 'font-medium tabular-nums text-slate-900 dark:text-white'
        }
      >
        {valor}
      </span>
    </div>
  )
}

export function TarjetaVivienda({
  vivienda,
  proyecto,
  valorBase,
  gastosNotariales,
  recargoEsquinera,
  descuento,
  valorTotal,
}: {
  vivienda: ViviendaDetalle
  proyecto: string
  valorBase: number
  gastosNotariales: number
  recargoEsquinera: number
  descuento: number
  valorTotal: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      className='rounded-lg bg-slate-100 p-4 dark:bg-slate-700/50'
    >
      <div className='flex items-center gap-3'>
        <PlacaCasa>
          {vivienda.manzana_nombre ?? '?'}
          {vivienda.numero}
        </PlacaCasa>
        <div className='min-w-0'>
          <p className='text-sm font-semibold text-slate-900 dark:text-white'>
            Manzana {vivienda.manzana_nombre ?? '?'} · Casa {vivienda.numero}
          </p>
          <p className='break-words text-[13px] leading-snug text-slate-600 dark:text-slate-300'>
            {proyecto}
            {recargoEsquinera > 0 ? ' · Esquinera' : ''}
          </p>
        </div>
      </div>

      <div className='mt-3 space-y-1.5 border-t border-slate-300 pt-3 dark:border-slate-600'>
        <Fila etiqueta='Valor de la casa' valor={formatCurrency(valorBase)} />
        <Fila
          etiqueta='Gastos notariales'
          valor={`+ ${formatCurrency(gastosNotariales)}`}
        />
        {recargoEsquinera > 0 ? (
          <Fila
            etiqueta='Recargo esquinera'
            valor={`+ ${formatCurrency(recargoEsquinera)}`}
          />
        ) : null}
        {descuento > 0 ? (
          <Fila
            etiqueta='Descuento'
            valor={`− ${formatCurrency(descuento)}`}
            tono='descuento'
          />
        ) : null}
      </div>

      <div className='mt-3 flex flex-wrap items-baseline justify-between gap-x-3 border-t border-slate-300 pt-2.5 dark:border-slate-600'>
        <span className='text-sm font-semibold text-slate-900 dark:text-white'>
          Total que debe cubrir el cliente
        </span>
        <span className='font-[family-name:var(--font-jakarta)] text-lg font-bold tabular-nums tracking-tight text-slate-900 dark:text-white'>
          {formatCurrency(valorTotal)}
        </span>
      </div>
    </motion.div>
  )
}
