import { Casita } from '@/components/marca/Casita'
import { cn } from '@/shared/utils/helpers'

import type { Proyecto } from '../types'
import { calcularInventario, partesInventario } from '../utils/inventario'

/**
 * Inventario de viviendas: porcentaje vendido, barra por estado y leyenda con
 * casitas. `detallado` (encabezado del detalle) separa las vendidas en
 * escrituradas y asignadas.
 */
export function InventarioProyecto({
  proyecto,
  detallado = false,
}: {
  proyecto: Pick<Proyecto, 'manzanas'>
  detallado?: boolean
}) {
  const inv = calcularInventario(proyecto.manzanas)
  if (inv.total === 0) {
    return (
      <span className='text-sm text-slate-600 dark:text-slate-400'>
        Sin viviendas
      </span>
    )
  }
  const partes = partesInventario(inv, detallado)
  const barra = (
    <span
      aria-hidden
      className='flex h-3 gap-[2px] overflow-hidden rounded-[4px]'
    >
      {partes
        .filter(p => p.n > 0)
        .map(p => (
          <span
            key={p.id}
            className={cn('h-full min-w-1', p.color)}
            style={{ flex: `${p.n} 0 0` }}
          />
        ))}
    </span>
  )
  const leyenda = partes.map(p => (
    <span key={p.id} className='flex items-center gap-1.5'>
      <Casita className={cn('h-3 w-3', p.color)} />
      <span className='font-semibold tabular-nums text-slate-900 dark:text-white'>
        {p.n}
      </span>
      {p.label}
    </span>
  ))

  if (detallado) {
    return (
      <div className='text-sm text-slate-600 dark:text-slate-300'>
        <p className='flex items-end gap-3'>
          <span className='font-[family-name:var(--font-jakarta)] text-2xl font-bold tabular-nums leading-none tracking-tighter text-[#c62828] dark:text-red-400'>
            {inv.pct}
            <span className='text-lg'>%</span>
          </span>
          <span className='leading-snug'>
            vendido
            <br />
            {inv.vendidas} de {inv.total} viviendas
          </span>
        </p>
        <div className='mt-4'>{barra}</div>
        <p className='mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5'>{leyenda}</p>
      </div>
    )
  }

  return (
    <span className='flex w-full items-center gap-5'>
      <span className='w-[4.5rem] flex-shrink-0'>
        <span className='block font-[family-name:var(--font-jakarta)] text-xl font-bold tabular-nums leading-none tracking-tighter text-[#c62828] dark:text-red-400'>
          {inv.pct}
          <span className='text-base'>%</span>
        </span>
        <span className='mt-1 block text-xs text-slate-600 dark:text-slate-400'>
          de {inv.total}
        </span>
      </span>
      <span className='min-w-0 flex-1'>
        {barra}
        <span className='mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-slate-600 dark:text-slate-400'>
          {leyenda}
        </span>
      </span>
    </span>
  )
}
