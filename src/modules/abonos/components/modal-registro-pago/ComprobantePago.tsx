'use client'

import { useEffect, useState } from 'react'

import {
  AlertCircle,
  Eye,
  FileText,
  Image as ImageIcon,
  Upload,
  X,
} from 'lucide-react'

import NextImage from 'next/image'

import { TEMA_DOCUMENTOS } from '@/shared/documentos/config/documentos-tema'
import { cn } from '@/shared/utils/helpers'

import type { ModoRegistro } from '../../types'

import { modalAbonoStyles as s } from './ModalRegistroPago.styles'

const MIME_ACEPTADOS = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]
const TAMANO_MAX = 10 * 1024 * 1024 // 10 MB
const INPUT_ID = 'comprobante-pago-input'

interface ComprobantePagoProps {
  modo?: ModoRegistro
  /** Reemplazan los textos del modo (p. ej. en una devolución) */
  titulo?: string
  ayuda?: string
  archivo: File | null
  onArchivoChange: (archivo: File | null) => void
  error?: string
  /** Al editar no es obligatorio (el abono ya existe) */
  obligatorio?: boolean
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function ComprobantePago({
  modo = 'abono',
  titulo,
  ayuda,
  archivo,
  onArchivoChange,
  error,
  obligatorio = true,
}: ComprobantePagoProps) {
  const [dragOver, setDragOver] = useState(false)
  const [localError, setLocalError] = useState<string | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  useEffect(() => {
    if (!archivo || !archivo.type.startsWith('image/')) {
      setPreviewUrl(null)
      return
    }
    const url = URL.createObjectURL(archivo)
    setPreviewUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [archivo])

  const errorMsg = error || localError || null

  const label =
    modo === 'desembolso'
      ? {
          title: 'Soporte del desembolso',
          hint: 'Comprobante o certificación del banco o la entidad.',
        }
      : {
          title: 'Comprobante del pago',
          hint: 'Foto o PDF del recibo, la consignación o la transferencia.',
        }

  function validarYSeleccionar(file: File) {
    if (!MIME_ACEPTADOS.includes(file.type)) {
      setLocalError('Formato no válido. Usa JPG, PNG, WEBP o PDF.')
      return
    }
    if (file.size > TAMANO_MAX) {
      setLocalError('El archivo supera el límite de 10 MB.')
      return
    }
    setLocalError(null)
    onArchivoChange(file)
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) validarYSeleccionar(file)
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) validarYSeleccionar(file)
    e.target.value = ''
  }

  function handleClear(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    setLocalError(null)
    onArchivoChange(null)
  }

  function handleVerArchivo(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    if (!archivo) return
    const url = URL.createObjectURL(archivo)
    window.open(url, '_blank', 'noopener,noreferrer')
    // Revoke after enough time for the new tab to load
    setTimeout(() => URL.revokeObjectURL(url), 15_000)
  }

  const esImagen = archivo ? archivo.type.startsWith('image/') : false
  const esPDF = archivo?.type === 'application/pdf'

  const accion =
    'inline-flex h-10 flex-shrink-0 items-center justify-center gap-1.5 rounded-lg px-2.5 text-sm font-semibold transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c62828] dark:hover:bg-slate-700'

  const zonaContenido = (
    <div
      className={cn(
        'flex items-center gap-3 rounded-lg border px-3 py-2.5 transition-colors',
        archivo ? 'min-h-[60px]' : 'min-h-[68px] border-dashed',
        errorMsg
          ? 'border-red-500 bg-red-50 dark:bg-red-500/10'
          : dragOver
            ? 'border-[#c62828] bg-red-50 dark:bg-red-500/10'
            : archivo
              ? 'border-slate-300 dark:border-slate-700'
              : 'border-slate-400 bg-slate-50 hover:border-[#c62828] dark:border-slate-600 dark:bg-slate-800/60 dark:hover:border-red-400'
      )}
    >
      {!archivo ? (
        <>
          <Upload
            aria-hidden
            className={cn('h-5 w-5 flex-shrink-0', TEMA_DOCUMENTOS.texto)}
          />
          <div className='min-w-0'>
            <p className='text-sm text-slate-700 dark:text-slate-300'>
              <span className={cn('font-semibold', TEMA_DOCUMENTOS.texto)}>
                Elige un archivo
              </span>
              <span className='hidden sm:inline'> o arrástralo aquí</span>
            </p>
            <p className='text-[13px] text-slate-600 dark:text-slate-400'>
              JPG, PNG, WEBP o PDF · máx. 10 MB
            </p>
          </div>
        </>
      ) : (
        <>
          <div className='relative flex h-10 w-10 flex-shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'>
            {esImagen && previewUrl ? (
              <NextImage
                unoptimized
                src={previewUrl}
                alt='Vista previa del comprobante'
                fill
                className='object-cover'
              />
            ) : esPDF ? (
              <FileText className='h-5 w-5' />
            ) : (
              <ImageIcon className='h-5 w-5' />
            )}
          </div>
          <div className='min-w-0 flex-1'>
            <p className='line-clamp-2 break-all text-sm font-semibold leading-snug text-slate-900 dark:text-white'>
              {archivo.name}
            </p>
            <p className='text-[13px] text-slate-600 dark:text-slate-400'>
              {formatBytes(archivo.size)}
            </p>
          </div>
          <button
            type='button'
            onClick={handleVerArchivo}
            className={cn(accion, TEMA_DOCUMENTOS.texto)}
            title='Ver archivo en nueva pestaña'
          >
            <Eye className='h-4 w-4' />
            Ver
          </button>
          <button
            type='button'
            onClick={handleClear}
            className={cn(
              accion,
              '-ml-2 w-10 px-0 text-slate-600 dark:text-slate-300'
            )}
            aria-label='Quitar archivo'
            title='Quitar archivo'
          >
            <X className='h-4 w-4' />
          </button>
        </>
      )}
    </div>
  )

  return (
    <div>
      <p className={s.label}>
        {titulo ?? label.title}{' '}
        {obligatorio ? (
          <span className={s.obligatorio}>*</span>
        ) : (
          <span className={s.opcional}>(opcional)</span>
        )}
      </p>
      <p className={cn(s.ayuda, '-mt-1 mb-1.5')}>{ayuda ?? label.hint}</p>

      {/*
        Label htmlFor → abre el file picker nativamente.
        Evita inputRef.click() programático que interfiere con el FocusTrap/DismissableLayer de Radix Dialog.
        Cuando ya hay archivo, usamos div (no necesitamos label ni cursor-pointer).
      */}
      {!archivo ? (
        <label
          htmlFor={INPUT_ID}
          className='block cursor-pointer'
          onDragOver={e => {
            e.preventDefault()
            setDragOver(true)
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
        >
          {zonaContenido}
        </label>
      ) : (
        <div
          onDragOver={e => {
            e.preventDefault()
            setDragOver(true)
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
        >
          {zonaContenido}
        </div>
      )}

      {/* Input real — tabIndex -1 para no interferir con el FocusTrap de Radix */}
      <input
        id={INPUT_ID}
        type='file'
        accept={MIME_ACEPTADOS.join(',')}
        onChange={handleChange}
        tabIndex={-1}
        className='sr-only'
      />

      {errorMsg ? (
        <p className={s.error} role='alert'>
          <AlertCircle className='mt-0.5 h-3.5 w-3.5 flex-shrink-0' />
          {errorMsg}
        </p>
      ) : null}
    </div>
  )
}
