'use client'

/** Fila de una categoría en el gestor: ícono de color, nombre y acciones */

import { Lock, Pencil, Trash2 } from 'lucide-react'

import { LoadingSpinner } from '@/shared/components/ui/Loading'
import { Tooltip } from '@/shared/components/ui/Tooltip'

import type { CategoriaDocumento } from '../../types'
import { colorCategoria } from '../../utils/categoria-color'
import { CategoriaIcon } from '../shared/categoria-icon'

interface CategoriaCardProps {
  categoria: CategoriaDocumento
  onEditar: (categoria: CategoriaDocumento) => void
  /** Solo administradores; no se ofrece en categorías del sistema */
  onEliminar?: (categoria: CategoriaDocumento) => void
  eliminando?: boolean
}

const btnAccion =
  'flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 transition-colors disabled:opacity-50'

export function CategoriaCard({
  categoria,
  onEditar,
  onEliminar,
  eliminando = false,
}: CategoriaCardProps) {
  const hex = colorCategoria(categoria.color)

  return (
    <div className='flex h-full items-center gap-4 border-b border-slate-200 py-3 dark:border-slate-700/60'>
      <CategoriaIcon
        icono={categoria.icono}
        color={hex}
        size={24}
        className='flex-shrink-0'
      />

      <div className='min-w-0 flex-1'>
        <p className='break-words text-[15px] font-semibold text-slate-900 dark:text-white'>
          {categoria.nombre}
        </p>
        <p className='text-sm text-slate-600 dark:text-slate-400'>
          {categoria.descripcion || 'Sin descripción'}
        </p>
        {categoria.es_sistema ? (
          <p className='mt-0.5 flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400'>
            <Lock className='h-3.5 w-3.5' />
            Del sistema
          </p>
        ) : null}
      </div>

      <div className='flex flex-shrink-0 items-center gap-0.5'>
        <Tooltip content='Editar' side='top'>
          <button
            type='button'
            onClick={() => onEditar(categoria)}
            aria-label={`Editar ${categoria.nombre}`}
            className={`${btnAccion} hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-700 dark:hover:text-white`}
          >
            <Pencil className='h-4 w-4' />
          </button>
        </Tooltip>
        {onEliminar ? (
          <Tooltip content='Eliminar' side='top'>
            <button
              type='button'
              onClick={() => onEliminar(categoria)}
              disabled={eliminando}
              aria-label={`Eliminar ${categoria.nombre}`}
              className={`${btnAccion} hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-300`}
            >
              {eliminando ? (
                <LoadingSpinner size='sm' />
              ) : (
                <Trash2 className='h-4 w-4' />
              )}
            </button>
          </Tooltip>
        ) : null}
      </div>
    </div>
  )
}
