/**
 * MoverACarpetaModal — Modal para mover un documento a una carpeta.
 * Permite navegar entre carpetas y subcarpetas (drill-down) antes de
 * confirmar el destino con el botón "Mover aquí".
 */
'use client'

import { useEffect, useState } from 'react'

import { ChevronRight, Folder, FolderRoot, X } from 'lucide-react'
import { createPortal } from 'react-dom'

import {
  useBreadcrumbsQuery,
  useCarpetasQuery,
} from '@/shared/documentos/hooks/useCarpetasQuery'
import type { TipoEntidad } from '@/shared/documentos/types/entidad.types'

interface MoverACarpetaModalProps {
  isOpen: boolean
  onClose: () => void
  onMover: (carpetaId: string | null) => void
  entidadId: string
  tipoEntidad: TipoEntidad
  carpetaActualId?: string | null
  cargando?: boolean
}

export function MoverACarpetaModal({
  isOpen,
  onClose,
  onMover,
  entidadId,
  tipoEntidad,
  carpetaActualId,
  cargando = false,
}: MoverACarpetaModalProps) {
  // Carpeta que se está explorando dentro del modal (null = raíz)
  const [navegandoId, setNavegandoId] = useState<string | null>(null)

  // Reiniciar navegación cada vez que se abre el modal
  useEffect(() => {
    if (isOpen) setNavegandoId(null)
  }, [isOpen])

  const { carpetas } = useCarpetasQuery(entidadId, tipoEntidad, navegandoId)
  const { breadcrumbs } = useBreadcrumbsQuery(navegandoId)

  if (!isOpen) return null

  const esUbicacionActual = navegandoId === (carpetaActualId ?? null)

  return createPortal(
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4'>
      <div className='absolute inset-0 bg-slate-950/70' onClick={onClose} />

      <div className='relative flex max-h-[80vh] w-full max-w-sm flex-col rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-800'>
        {/* Header */}
        <div className='flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-700'>
          <h3 className='font-[family-name:var(--font-jakarta)] text-lg font-bold text-slate-900 dark:text-white'>
            Mover a carpeta
          </h3>
          <button
            type='button'
            onClick={onClose}
            className='flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-700 dark:hover:text-slate-300'
          >
            <X className='h-5 w-5' />
          </button>
        </div>

        {/* Breadcrumb de navegación */}
        <div className='flex items-center gap-1 overflow-x-auto whitespace-nowrap border-b border-slate-100 px-5 py-2.5 text-sm dark:border-slate-700/60'>
          {breadcrumbs.map((crumb, i) => {
            const isLast = i === breadcrumbs.length - 1
            return (
              <span
                key={crumb.id ?? 'root'}
                className='flex items-center gap-1'
              >
                {i > 0 ? (
                  <ChevronRight className='h-3 w-3 flex-shrink-0 text-slate-300 dark:text-slate-600' />
                ) : null}
                {isLast ? (
                  <span className='font-medium text-slate-700 dark:text-slate-200'>
                    {crumb.nombre}
                  </span>
                ) : (
                  <button
                    type='button'
                    onClick={() => setNavegandoId(crumb.id)}
                    className='text-slate-500 hover:text-[#c62828] hover:underline dark:text-slate-400 dark:hover:text-red-400'
                  >
                    {crumb.nombre}
                  </button>
                )}
              </span>
            )
          })}
        </div>

        {/* Lista de subcarpetas del nivel actual */}
        <div className='min-h-[120px] flex-1 overflow-y-auto px-3 py-2'>
          {carpetas.length === 0 ? (
            <p className='px-3 py-6 text-center text-sm text-slate-600 dark:text-slate-400'>
              Sin subcarpetas en esta ubicación
            </p>
          ) : (
            carpetas.map(carpeta => (
              <button
                key={carpeta.id}
                type='button'
                onClick={() => setNavegandoId(carpeta.id)}
                className='flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors hover:bg-slate-100 dark:hover:bg-slate-700'
              >
                <Folder className='h-5 w-5 flex-shrink-0 fill-current text-amber-500' />
                <span className='min-w-0 flex-1 break-words font-medium text-slate-700 dark:text-slate-300'>
                  {carpeta.nombre}
                </span>
                {carpeta.id === carpetaActualId ? (
                  <span className='flex-shrink-0 text-sm text-slate-400'>
                    Ubicación actual
                  </span>
                ) : null}
                <ChevronRight className='h-4 w-4 flex-shrink-0 text-slate-400' />
              </button>
            ))
          )}
        </div>

        {/* Footer: confirmar mover a la ubicación que se está explorando */}
        <div className='flex items-center justify-between gap-2 border-t border-slate-200 px-5 py-3 dark:border-slate-700'>
          <button
            type='button'
            onClick={onClose}
            className='rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700'
          >
            Cancelar
          </button>
          <button
            type='button'
            onClick={() => onMover(navegandoId)}
            disabled={esUbicacionActual || cargando}
            className='flex items-center gap-1.5 rounded-lg bg-[#c62828] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#a81f22] disabled:cursor-not-allowed disabled:opacity-50'
          >
            {navegandoId === null ? (
              <FolderRoot className='h-4 w-4' />
            ) : (
              <Folder className='h-4 w-4' />
            )}
            {esUbicacionActual ? 'Ubicación actual' : 'Mover aquí'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}
