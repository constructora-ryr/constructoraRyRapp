/**
 * Cuadrícula con todos los números de la manzana: los libres se eligen con
 * un toque; los ya registrados aparecen tachados y no se pueden elegir.
 */

'use client'

import { cn } from '@/lib/utils'
import { OPCION } from '@/shared/components/accordion-wizard'

import type { NumeroCasa } from '../../hooks/usePasoUbicacion'

export function SelectorNumero({
  numeros,
  seleccionado,
  onSeleccionar,
  cargando,
  error,
}: {
  numeros: NumeroCasa[]
  seleccionado: string
  onSeleccionar: (numero: string) => void
  cargando: boolean
  error?: boolean
}) {
  if (cargando) {
    return (
      <div className='h-24 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-700' />
    )
  }

  return (
    <div>
      <div
        role='radiogroup'
        aria-label='Número de casa'
        className={cn(
          'grid grid-cols-6 gap-2 rounded-xl sm:grid-cols-10',
          error && OPCION.grupoError
        )}
      >
        {numeros.map(({ numero, ocupado }) => {
          const activo = numero === seleccionado
          return (
            <button
              key={numero}
              type='button'
              role='radio'
              aria-checked={activo}
              disabled={ocupado}
              title={ocupado ? `Casa ${numero} ya registrada` : undefined}
              onClick={() => onSeleccionar(numero)}
              className={cn(
                'flex h-10 items-center justify-center rounded-lg text-sm font-semibold tabular-nums',
                OPCION.base,
                ocupado
                  ? 'cursor-not-allowed border-transparent bg-slate-100 text-slate-500 line-through dark:bg-slate-700/50 dark:text-slate-400'
                  : activo
                    ? OPCION.elegida
                    : OPCION.libre
              )}
            >
              {numero}
            </button>
          )
        })}
      </div>
      <div className='mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-slate-600 dark:text-slate-400'>
        <span className='flex items-center gap-1.5'>
          <span className='h-3 w-3 rounded border border-slate-400 bg-white dark:border-slate-500 dark:bg-slate-900' />
          Libre
        </span>
        <span className='flex items-center gap-1.5'>
          <span className='h-3 w-3 rounded bg-slate-300 dark:bg-slate-600' />
          Ya registrada
        </span>
        <span className='flex items-center gap-1.5'>
          <span className='h-3 w-3 rounded bg-zinc-900 dark:bg-white' />
          Seleccionada
        </span>
      </div>
    </div>
  )
}
