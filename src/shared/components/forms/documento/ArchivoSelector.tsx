'use client'

/**
 * Zona para elegir el archivo a subir (arrastrar o clic/toque) y tarjeta del
 * archivo elegido, con miniatura si es imagen. Los formatos y el tamaño
 * máximo vienen del módulo (config/tipos-archivo).
 */

import { useEffect, useState, type RefObject } from 'react'

import { motion } from 'framer-motion'
import { AlertCircle, FileText, ImageIcon, UploadCloud, X } from 'lucide-react'

import { TEMA_DOCUMENTOS as tema } from '@/shared/documentos/config/documentos-tema'
import {
  formatosArchivo,
  type FormatosArchivo,
} from '@/shared/documentos/config/tipos-archivo'
import {
  formatFileSize,
  getFileExtension,
} from '@/shared/documentos/types/documento.types'
import { cn } from '@/shared/utils/helpers'

interface ArchivoSelectorProps {
  archivoSeleccionado: File | null
  errorArchivo: string | null
  isDragging: boolean
  fileInputRef: RefObject<HTMLInputElement | null>
  formatos?: FormatosArchivo
  onDragOver: (e: React.DragEvent<HTMLDivElement>) => void
  onDragLeave: (e: React.DragEvent<HTMLDivElement>) => void
  onDrop: (e: React.DragEvent<HTMLDivElement>) => void
  onFileInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  onLimpiarArchivo: () => void
}

/** URL local para la miniatura de una imagen (se libera al cambiar) */
function useMiniatura(archivo: File | null) {
  const [url, setUrl] = useState<string | null>(null)
  useEffect(() => {
    if (!archivo?.type.startsWith('image/')) {
      setUrl(null)
      return
    }
    const objeto = URL.createObjectURL(archivo)
    setUrl(objeto)
    return () => URL.revokeObjectURL(objeto)
  }, [archivo])
  return url
}

function ArchivoElegido({
  archivo,
  onQuitar,
}: {
  archivo: File
  onQuitar: () => void
}) {
  const miniatura = useMiniatura(archivo)
  const Icono = archivo.type.startsWith('image/') ? ImageIcon : FileText

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className='flex items-center gap-4 rounded-xl border border-slate-300 bg-white p-3 dark:border-slate-600 dark:bg-slate-900/40'
    >
      {miniatura ? (
        // eslint-disable-next-line @next/next/no-img-element -- blob: local de la vista previa
        <img
          src={miniatura}
          alt=''
          className='h-14 w-14 flex-shrink-0 rounded-lg object-cover ring-1 ring-slate-200 dark:ring-slate-700'
        />
      ) : (
        <span className='flex h-14 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-zinc-900 text-white dark:bg-slate-700'>
          <Icono className='h-6 w-6' />
        </span>
      )}

      <div className='min-w-0 flex-1'>
        <p className='break-all text-[15px] font-semibold text-slate-900 dark:text-white'>
          {archivo.name}
        </p>
        <p className='mt-0.5 text-sm text-slate-600 dark:text-slate-300'>
          {getFileExtension(archivo.name).toUpperCase()},{' '}
          {formatFileSize(archivo.size)}.{' '}
          <span className='font-medium text-emerald-700 dark:text-emerald-400'>
            Listo para subir
          </span>
        </p>
      </div>

      <button
        type='button'
        onClick={onQuitar}
        aria-label='Quitar archivo'
        title='Elegir otro archivo'
        className='flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white'
      >
        <X className='h-4 w-4' />
      </button>
    </motion.div>
  )
}

export function ArchivoSelector({
  archivoSeleccionado,
  errorArchivo,
  isDragging,
  fileInputRef,
  formatos = formatosArchivo('proyecto'),
  onDragOver,
  onDragLeave,
  onDrop,
  onFileInputChange,
  onLimpiarArchivo,
}: ArchivoSelectorProps) {
  if (archivoSeleccionado) {
    return (
      <ArchivoElegido
        archivo={archivoSeleccionado}
        onQuitar={onLimpiarArchivo}
      />
    )
  }

  const abrir = () => fileInputRef.current?.click()

  return (
    <div className='space-y-2'>
      <div
        role='button'
        tabIndex={0}
        aria-label='Elegir archivo para subir'
        onClick={abrir}
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            abrir()
          }
        }}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        className={cn(
          'cursor-pointer rounded-xl border-2 border-dashed px-6 py-8 text-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c62828] sm:py-10',
          errorArchivo
            ? 'border-red-300 bg-red-50/60 dark:border-red-500/40 dark:bg-red-500/5'
            : isDragging
              ? 'border-[#c62828] bg-red-50 dark:bg-red-950/30'
              : 'border-slate-300 bg-slate-50/60 hover:border-[#c62828] hover:bg-white dark:border-slate-600 dark:bg-slate-900/30 dark:hover:border-red-400'
        )}
      >
        <input
          ref={fileInputRef}
          type='file'
          onChange={onFileInputChange}
          className='hidden'
          accept={formatos.accept}
        />

        <UploadCloud
          aria-hidden
          className={cn('mx-auto mb-3 h-10 w-10', tema.texto)}
        />

        <p className='text-base font-bold text-slate-900 dark:text-white'>
          {isDragging ? (
            'Suelta el archivo aquí'
          ) : (
            <>
              <span className='hidden sm:inline'>
                Arrastra un archivo o{' '}
                <span className={tema.texto}>haz clic para elegirlo</span>
              </span>
              <span className='sm:hidden'>
                Toca para <span className={tema.texto}>elegir un archivo</span>
              </span>
            </>
          )}
        </p>
        <p className='mt-1 text-sm text-slate-600 dark:text-slate-400'>
          {formatos.etiquetas.join(', ')}. Máximo{' '}
          {formatFileSize(formatos.tamanoMaximo)}.
        </p>
      </div>

      {errorArchivo ? (
        <motion.p
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          role='alert'
          className='flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300'
        >
          <AlertCircle className='mt-0.5 h-4 w-4 flex-shrink-0' />
          {errorArchivo}
        </motion.p>
      ) : null}
    </div>
  )
}
