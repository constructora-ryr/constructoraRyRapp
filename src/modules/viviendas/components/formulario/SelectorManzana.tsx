/**
 * Manzanas del proyecto como tarjetas: cuántas casas faltan por registrar y
 * una barra con lo ya registrado.
 */

'use client'

import { Check, MapPin } from 'lucide-react'

import { cn } from '@/lib/utils'
import { OPCION } from '@/shared/components/accordion-wizard'

import type { ManzanaConDisponibilidad } from '../../types'

export function SelectorManzana({
  manzanas,
  seleccionada,
  onSeleccionar,
  cargando,
  error,
}: {
  manzanas: ManzanaConDisponibilidad[]
  seleccionada: string
  onSeleccionar: (id: string) => void
  cargando: boolean
  error?: boolean
}) {
  if (cargando) {
    return (
      <div className='grid grid-cols-2 gap-2 sm:grid-cols-3'>
        {[0, 1, 2].map(i => (
          <div
            key={i}
            className='h-[74px] animate-pulse rounded-lg bg-slate-100 dark:bg-slate-700'
          />
        ))}
      </div>
    )
  }

  if (manzanas.length === 0) {
    return (
      <p className='rounded-lg bg-slate-100 p-4 text-sm text-slate-700 dark:bg-slate-700/50 dark:text-slate-200'>
        Este proyecto no tiene casas pendientes por registrar.
      </p>
    )
  }

  return (
    <div
      role='radiogroup'
      aria-label='Manzana'
      className={cn(
        'grid grid-cols-2 gap-2 rounded-xl sm:grid-cols-3',
        error && OPCION.grupoError
      )}
    >
      {manzanas.map(m => {
        const activa = m.id === seleccionada
        const registradas = m.viviendas_creadas
        const porcentaje = m.total_viviendas
          ? Math.round((registradas / m.total_viviendas) * 100)
          : 0
        return (
          <button
            key={m.id}
            type='button'
            role='radio'
            aria-checked={activa}
            onClick={() => onSeleccionar(m.id)}
            className={cn(
              'rounded-lg p-3 text-left',
              OPCION.base,
              activa ? OPCION.tarjetaElegida : OPCION.libre
            )}
          >
            <div className='flex items-center gap-2'>
              <span className={activa ? OPCION.iconoElegido : OPCION.icono}>
                {activa ? (
                  <Check className='h-4 w-4' />
                ) : (
                  <MapPin className='h-4 w-4' />
                )}
              </span>
              <span className='min-w-0 break-words text-sm font-semibold text-slate-900 dark:text-white'>
                Manzana {m.nombre}
              </span>
            </div>
            <p className='mt-2 text-[13px] leading-snug text-slate-600 dark:text-slate-400'>
              <span className='font-semibold text-slate-900 dark:text-white'>
                {m.viviendas_disponibles}
              </span>{' '}
              por registrar · {m.total_viviendas} en total
            </p>
            <div className='mt-2 h-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700'>
              <div
                className='h-full rounded-full bg-slate-500 dark:bg-slate-400'
                style={{ width: `${porcentaje}%` }}
              />
            </div>
          </button>
        )
      })}
    </div>
  )
}
