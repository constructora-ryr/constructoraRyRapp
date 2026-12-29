/**
 * CarpetaFormModal — Modal para crear o renombrar carpetas.
 */
'use client'

import { useEffect, useState } from 'react'

import { Folder, X } from 'lucide-react'
import { createPortal } from 'react-dom'

import type { CarpetaDocumentoRow } from '@/shared/documentos/types/carpeta.types'

interface CarpetaFormModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (nombre: string, descripcion?: string) => void
  /** Si se pasa, es modo edición */
  carpeta?: CarpetaDocumentoRow | null
  cargando?: boolean
}

export function CarpetaFormModal({
  isOpen,
  onClose,
  onSubmit,
  carpeta,
  cargando = false,
}: CarpetaFormModalProps) {
  const [nombre, setNombre] = useState('')
  const [descripcion, setDescripcion] = useState('')

  const esEdicion = !!carpeta

  useEffect(() => {
    if (carpeta) {
      setNombre(carpeta.nombre)
      setDescripcion(carpeta.descripcion || '')
    } else {
      setNombre('')
      setDescripcion('')
    }
  }, [carpeta, isOpen])

  if (!isOpen) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const nombreTrimmed = nombre.trim()
    if (!nombreTrimmed) return
    onSubmit(nombreTrimmed, descripcion.trim() || undefined)
  }

  return createPortal(
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4'>
      {/* Backdrop */}
      <div className='absolute inset-0 bg-slate-950/70' onClick={onClose} />

      {/* Modal */}
      <div className='relative w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-800'>
        {/* Header */}
        <div className='flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-700'>
          <div className='flex items-center gap-2'>
            <Folder className='h-5 w-5 text-slate-600 dark:text-slate-400' />
            <h3 className='font-[family-name:var(--font-jakarta)] text-lg font-bold text-slate-900 dark:text-white'>
              {esEdicion ? 'Renombrar carpeta' : 'Nueva carpeta'}
            </h3>
          </div>
          <button
            type='button'
            onClick={onClose}
            className='flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-700 dark:hover:text-slate-300'
          >
            <X className='h-5 w-5' />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className='space-y-4 px-5 py-4'>
          <div>
            <label
              htmlFor='carpeta-nombre'
              className='mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300'
            >
              Nombre de la carpeta
            </label>
            <input
              id='carpeta-nombre'
              type='text'
              value={nombre}
              onChange={e => setNombre(e.target.value)}
              placeholder='Ej: Fotos vivienda, Licencias, Contratos...'
              className='w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 focus:border-[#c62828] focus:outline-none focus:ring-2 focus:ring-[#c62828]/20 dark:border-slate-600 dark:bg-slate-900/50 dark:text-white dark:placeholder:text-slate-500'
              maxLength={100}
              autoFocus
              required
            />
          </div>

          <div>
            <label
              htmlFor='carpeta-descripcion'
              className='mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300'
            >
              Descripción <span className='text-slate-400'>(opcional)</span>
            </label>
            <input
              id='carpeta-descripcion'
              type='text'
              value={descripcion}
              onChange={e => setDescripcion(e.target.value)}
              placeholder='Breve descripción del contenido...'
              className='w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 focus:border-[#c62828] focus:outline-none focus:ring-2 focus:ring-[#c62828]/20 dark:border-slate-600 dark:bg-slate-900/50 dark:text-white dark:placeholder:text-slate-500'
              maxLength={200}
            />
          </div>

          {/* Actions */}
          <div className='flex justify-end gap-2 pt-2'>
            <button
              type='button'
              onClick={onClose}
              className='rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700'
            >
              Cancelar
            </button>
            <button
              type='submit'
              disabled={!nombre.trim() || cargando}
              className='rounded-lg bg-[#c62828] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#a81f22] disabled:cursor-not-allowed disabled:opacity-50'
            >
              {cargando
                ? 'Guardando...'
                : esEdicion
                  ? 'Guardar'
                  : 'Crear carpeta'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  )
}
