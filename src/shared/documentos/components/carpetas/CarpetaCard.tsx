/**
 * CarpetaCard — Carpeta en la lista de documentos: nombre, conteo y acciones
 * (renombrar, eliminar).
 */
'use client'

import { Folder, MoreVertical, Pencil, Trash2 } from 'lucide-react'

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu'
import type { CarpetaConConteo } from '@/shared/documentos/types/carpeta.types'

interface CarpetaCardProps {
  carpeta: CarpetaConConteo
  onOpen: (carpetaId: string) => void
  onRename: (carpeta: CarpetaConConteo) => void
  onDelete: (carpeta: CarpetaConConteo) => void
}

export function CarpetaCard({
  carpeta,
  onOpen,
  onRename,
  onDelete,
}: CarpetaCardProps) {
  const totalItems = carpeta.cantidad_documentos + carpeta.cantidad_subcarpetas

  return (
    <div className='flex items-center rounded-xl bg-white ring-1 ring-slate-200 transition-colors focus-within:ring-2 focus-within:ring-[#c62828] hover:bg-slate-50 dark:bg-slate-800/60 dark:ring-slate-700/60 dark:hover:bg-slate-700/50'>
      <button
        type='button'
        onClick={() => onOpen(carpeta.id)}
        className='flex min-w-0 flex-1 items-center gap-3 py-2 pl-3 text-left focus:outline-none'
      >
        <span
          aria-hidden
          className='flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-500 dark:bg-amber-500/20 dark:text-amber-400'
        >
          <Folder className='h-4 w-4 fill-current' />
        </span>
        <span className='min-w-0'>
          <span className='block break-words text-sm font-semibold leading-snug text-slate-900 dark:text-white'>
            {carpeta.nombre}
          </span>
          <span className='block text-[13px] tabular-nums text-slate-600 dark:text-slate-400'>
            {totalItems === 0
              ? 'Vacía'
              : totalItems === 1
                ? '1 elemento'
                : `${totalItems} elementos`}
          </span>
        </span>
      </button>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type='button'
            aria-label={`Acciones de ${carpeta.nombre}`}
            className='mr-1 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-200 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-600 dark:hover:text-white'
          >
            <MoreVertical className='h-4 w-4' />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end' className='w-44'>
          <DropdownMenuItem onClick={() => onRename(carpeta)}>
            <Pencil className='mr-2 h-4 w-4' />
            Renombrar
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => onDelete(carpeta)}
            className='text-red-600 focus:text-red-700 dark:text-red-400'
          >
            <Trash2 className='mr-2 h-4 w-4' />
            Eliminar
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
