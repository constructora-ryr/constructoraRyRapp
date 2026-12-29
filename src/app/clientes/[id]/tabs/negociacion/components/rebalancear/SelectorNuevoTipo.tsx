'use client'

import { useState } from 'react'

import { Plus } from 'lucide-react'

import { getFuenteColorClasses } from '@/shared/constants/fuentes-pago.constants'

interface TipoDisponible {
  nombre: string
  descripcion: string
  requiere_entidad?: boolean
  color?: string
}

interface SelectorNuevoTipoProps {
  tiposDisponibles: TipoDisponible[]
  onAgregar: (tipo: string) => void
}

export function SelectorNuevoTipo({
  tiposDisponibles,
  onAgregar,
}: SelectorNuevoTipoProps) {
  const [abierto, setAbierto] = useState(false)

  if (tiposDisponibles.length === 0) return null

  const handleAgregar = (tipo: string) => {
    onAgregar(tipo)
    setAbierto(false)
  }

  if (!abierto) {
    return (
      <button
        type='button'
        onClick={() => setAbierto(true)}
        className='flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 py-3 text-sm font-medium text-slate-400 transition-all hover:border-slate-400 hover:bg-slate-100 hover:text-[#c62828] dark:border-slate-600 dark:text-slate-500 dark:hover:border-slate-500 dark:hover:bg-slate-700 dark:hover:text-red-400'
      >
        <div className='flex h-5 w-5 items-center justify-center rounded-full bg-slate-200 dark:bg-slate-600'>
          <Plus className='h-3 w-3' />
        </div>
        Agregar fuente de pago
      </button>
    )
  }

  return (
    <div className='overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700'>
      <p className='px-3 pb-2 pt-3 text-xs font-semibold text-slate-500'>
        Seleccionar tipo de fuente:
      </p>
      <div className='max-h-40 divide-y divide-slate-100 overflow-y-auto dark:divide-slate-700/50'>
        {tiposDisponibles.map(tipo => {
          const color = getFuenteColorClasses(tipo.color)
          return (
            <button
              key={tipo.nombre}
              type='button'
              onClick={() => handleAgregar(tipo.nombre)}
              className='flex w-full items-center gap-2.5 px-3 py-2.5 text-left transition-colors hover:bg-slate-100 dark:hover:bg-slate-700'
            >
              <span
                className={`h-2 w-2 flex-shrink-0 rounded-full ${color.barra}`}
              />
              <div>
                <p className='text-sm font-medium text-slate-900 dark:text-white'>
                  {tipo.nombre}
                </p>
                {tipo.descripcion && (
                  <p className='text-xs text-slate-400'>{tipo.descripcion}</p>
                )}
              </div>
            </button>
          )
        })}
      </div>
      <div className='border-t border-slate-100 px-3 pb-2 pt-1 dark:border-slate-700/50'>
        <button
          type='button'
          onClick={() => setAbierto(false)}
          className='text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
        >
          Cancelar
        </button>
      </div>
    </div>
  )
}
