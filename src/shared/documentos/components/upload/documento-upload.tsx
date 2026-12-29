'use client'

/**
 * Subida de un documento a una entidad (cliente, proyecto o vivienda).
 * La lógica vive en useDocumentoUpload; aquí solo se arma la UI.
 */

import { Link2 } from 'lucide-react'

import { DocumentoFormBase } from '@/shared/components/forms/documento'

import { useDocumentoUpload } from '../../hooks'
import { type TipoEntidad } from '../../types'

import { ModoDocumentoIdentidad } from './ModoDocumentoIdentidad'

interface DocumentoUploadProps {
  entidadId: string
  tipoEntidad: TipoEntidad
  /** Carpeta destino */
  carpetaId?: string | null
  onSuccess?: () => void
  onCancel?: () => void
  /** Para vincular el documento a un requisito pendiente */
  metadata?: Record<string, unknown> | null
  /** Cliente: cambiar de la subida general al trámite de la cédula */
  onSubirCedula?: () => void
}

export function DocumentoUpload({
  entidadId,
  tipoEntidad,
  carpetaId,
  onSuccess,
  onCancel,
  metadata,
  onSubirCedula,
}: DocumentoUploadProps) {
  const {
    formatos,
    isDragging,
    archivoSeleccionado,
    errorArchivo,
    subiendoDocumento,
    categorias,
    esDocumentoIdentidad,
    categoriaIdentidad,
    yaExisteDocumentoIdentidad,
    tipoDocumento,
    infoTipoDocumento,
    fileInputRef,
    register,
    handleSubmit,
    errors,
    setValue,
    watch,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleFileInputChange,
    limpiarArchivo,
  } = useDocumentoUpload({
    entidadId,
    tipoEntidad,
    carpetaId,
    metadata,
    onSuccess,
  })

  const autoIdentidad = metadata?.auto_check_identidad === true
  const categoriaBloqueadaPor =
    esDocumentoIdentidad && categoriaIdentidad
      ? 'Asignada por ser documento de identidad'
      : tipoDocumento && infoTipoDocumento?.categoria_sugerida
        ? 'Asignada por el requisito'
        : undefined

  return (
    <div className='space-y-5'>
      {tipoDocumento && infoTipoDocumento ? (
        <div className='flex items-start gap-3 rounded-xl bg-slate-100 p-4 dark:bg-slate-700/40'>
          <Link2 className='mt-0.5 h-5 w-5 flex-shrink-0 text-slate-500 dark:text-slate-400' />
          <p className='text-sm leading-relaxed text-slate-700 dark:text-slate-200'>
            <strong className='text-slate-900 dark:text-white'>
              Se vinculará automáticamente.
            </strong>{' '}
            Al subirlo quedará cumplido el requisito “{infoTipoDocumento.titulo}
            ”.
          </p>
        </div>
      ) : null}

      {tipoEntidad === 'cliente' && !tipoDocumento ? (
        <ModoDocumentoIdentidad
          esCedula={autoIdentidad}
          onSubirCedula={yaExisteDocumentoIdentidad ? undefined : onSubirCedula}
        />
      ) : null}

      <DocumentoFormBase
        archivoSeleccionado={archivoSeleccionado}
        errorArchivo={errorArchivo}
        isDragging={isDragging}
        fileInputRef={fileInputRef}
        formatos={formatos}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onFileInputChange={handleFileInputChange}
        onLimpiarArchivo={limpiarArchivo}
        categorias={categorias}
        isSubmitting={subiendoDocumento}
        categoriaBloqueadaPor={categoriaBloqueadaPor}
        register={register}
        handleSubmit={handleSubmit}
        errors={errors}
        setValue={setValue}
        watch={watch}
        onCancel={onCancel}
      />
    </div>
  )
}
