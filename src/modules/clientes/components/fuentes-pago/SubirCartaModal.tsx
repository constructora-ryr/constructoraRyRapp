'use client'

/**
 * Modal para subir el documento que pide una fuente de pago (carta de
 * aprobación del crédito, carta de asignación de la caja, carta de Mi Casa
 * Ya…). Resumen de la fuente, título editable y el
 * selector de archivo compartido. La categoría "Cartas de Aprobación" va fija y el documento
 * queda vinculado al requisito por metadata.
 */

import { useEffect } from 'react'

import { AnimatePresence, motion } from 'framer-motion'
import { Link2, Loader2, Lock, RotateCcw, Upload, X } from 'lucide-react'
import { createPortal } from 'react-dom'

import { iconoDeFuente } from '@/modules/clientes/components/documentos-pendientes/estilo-fuente'
import { ArchivoSelector } from '@/shared/components/forms/documento/ArchivoSelector'
import type { FormatosArchivo } from '@/shared/documentos/config/tipos-archivo'

import { useSubirCartaModal } from './useSubirCartaModal'

export interface DatosFuente {
  id: string
  tipo: string
  entidad?: string
  monto_aprobado: number
  tipo_documento_sistema?: string // ← tipo exacto para vinculación con la vista
  requisito_config_id?: string // ← FK al requisito: la vista lo usa para detectar doc subido
  // Datos para título inteligente
  vivienda?: {
    numero: string
    manzana: string
  }
  cliente?: {
    nombre_completo: string
  }
}

interface SubirCartaModalProps {
  isOpen: boolean
  onClose: () => void
  fuente: DatosFuente
  clienteId: string
  onSuccess?: () => void
}

/** Debe coincidir con la validación de useSubirCartaModal */
const FORMATOS_CARTA: FormatosArchivo = {
  accept: '.pdf,.jpg,.jpeg,.png',
  etiquetas: ['PDF', 'JPG', 'PNG'],
  tamanoMaximo: 10 * 1024 * 1024,
}

const formatMoney = (valor: number) => `$${valor.toLocaleString('es-CO')}`

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div className='min-w-0'>
      <dt className='text-sm text-slate-600 dark:text-slate-400'>{etiqueta}</dt>
      <dd className='break-words text-base font-bold tabular-nums text-slate-900 dark:text-white'>
        {valor}
      </dd>
    </div>
  )
}

export function SubirCartaModal({
  isOpen,
  onClose,
  fuente,
  clienteId,
  onSuccess,
}: SubirCartaModalProps) {
  const {
    archivo,
    isDragging,
    isUploading,
    errorArchivo,
    titulo,
    setTitulo,
    tituloSugerido,
    fileInputRef,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleFileChange,
    handleSubmit,
    limpiarArchivo,
  } = useSubirCartaModal({ fuente, clienteId, onClose, onSuccess })

  const cerrar = () => {
    if (!isUploading) onClose()
  }

  // Escape cierra (salvo mientras sube)
  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isUploading) onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, isUploading, onClose])

  const IconoFuente = iconoDeFuente(fuente.tipo)
  const nombreDocumento = fuente.tipo_documento_sistema || 'Carta de Aprobación'
  const puedeSubir = !!archivo && !isUploading && !!titulo.trim()

  const modalContent = (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key='backdrop-subir-carta'
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={cerrar}
            className='fixed inset-0 z-[9998] bg-slate-950/70'
          />

          <div className='pointer-events-none fixed inset-0 z-[9999] flex items-end justify-center sm:items-center sm:p-4'>
            <motion.div
              key='modal-subir-carta'
              role='dialog'
              aria-modal='true'
              aria-labelledby='subir-carta-titulo'
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 320, damping: 30 }}
              className='pointer-events-auto flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700/60 sm:rounded-2xl'
            >
              {/* Encabezado */}
              <div className='flex items-start gap-3 bg-gradient-to-br from-[#d42f2f] via-[#c62828] to-[#8e1620] py-4 pl-5 pr-3 text-white'>
                <IconoFuente
                  aria-hidden
                  className='mt-0.5 h-6 w-6 flex-shrink-0'
                />
                <div className='min-w-0 flex-1'>
                  <h2
                    id='subir-carta-titulo'
                    className='font-[family-name:var(--font-jakarta)] text-lg font-bold leading-snug'
                  >
                    Subir {nombreDocumento}
                  </h2>
                  <p className='mt-0.5 text-sm text-white/90'>
                    {fuente.tipo}
                    {fuente.entidad ? ` de ${fuente.entidad}` : ''}
                  </p>
                </div>
                <button
                  type='button'
                  onClick={cerrar}
                  disabled={isUploading}
                  aria-label='Cerrar'
                  className='flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg text-white transition-colors hover:bg-white/15 disabled:opacity-50'
                >
                  <X className='h-5 w-5' />
                </button>
              </div>

              {/* Cuerpo */}
              <div className='flex-1 space-y-4 overflow-y-auto px-5 py-4'>
                {/* Resumen de la fuente */}
                <dl className='grid grid-cols-2 gap-x-4 gap-y-3'>
                  {fuente.monto_aprobado > 0 ? (
                    <Dato
                      etiqueta='Monto aprobado'
                      valor={formatMoney(fuente.monto_aprobado)}
                    />
                  ) : null}
                  {fuente.vivienda ? (
                    <Dato
                      etiqueta='Vivienda'
                      valor={`${fuente.vivienda.manzana}${fuente.vivienda.numero}`}
                    />
                  ) : null}
                </dl>

                {/* Vinculación automática */}
                <p className='flex items-start gap-3 rounded-xl bg-slate-100 p-3 text-sm leading-relaxed text-slate-700 dark:bg-slate-800 dark:text-slate-200'>
                  <Link2 className='mt-0.5 h-4 w-4 flex-shrink-0 text-slate-500 dark:text-slate-400' />
                  <span>
                    <strong className='text-slate-900 dark:text-white'>
                      Se vinculará automáticamente.
                    </strong>{' '}
                    Al subirlo queda cumplido el requisito de esta fuente y
                    desaparece de los pendientes.
                  </span>
                </p>

                {/* Título */}
                <div>
                  <div className='mb-1.5 flex items-center justify-between gap-2'>
                    <label
                      htmlFor='subir-carta-input-titulo'
                      className='text-sm font-semibold text-slate-700 dark:text-slate-300'
                    >
                      Título del documento
                    </label>
                    {titulo !== tituloSugerido ? (
                      <button
                        type='button'
                        onClick={() => setTitulo(tituloSugerido)}
                        className='inline-flex items-center gap-1 text-sm font-semibold text-[#c62828] hover:underline dark:text-red-400'
                      >
                        <RotateCcw className='h-3.5 w-3.5' />
                        Restaurar sugerido
                      </button>
                    ) : null}
                  </div>
                  <input
                    id='subir-carta-input-titulo'
                    type='text'
                    value={titulo}
                    onChange={e => setTitulo(e.target.value)}
                    placeholder={tituloSugerido}
                    disabled={isUploading}
                    className='w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition-colors focus:border-[#c62828] focus:outline-none focus:ring-2 focus:ring-[#c62828]/20 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-600 dark:bg-slate-800 dark:text-white'
                  />
                  <p className='mt-1.5 text-sm text-slate-600 dark:text-slate-400'>
                    <Lock className='mr-1.5 inline h-3.5 w-3.5 align-[-2px]' />
                    Se guarda en la categoría{' '}
                    <strong className='font-semibold text-slate-700 dark:text-slate-300'>
                      Cartas de Aprobación
                    </strong>
                  </p>
                </div>

                {/* Archivo */}
                <ArchivoSelector
                  archivoSeleccionado={archivo}
                  errorArchivo={errorArchivo}
                  isDragging={isDragging}
                  fileInputRef={fileInputRef}
                  formatos={FORMATOS_CARTA}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onFileInputChange={handleFileChange}
                  onLimpiarArchivo={limpiarArchivo}
                />
              </div>

              {/* Acciones */}
              <div className='flex flex-col-reverse gap-2 border-t border-slate-100 bg-slate-50/80 px-5 py-3 dark:border-slate-800 dark:bg-slate-900/80 sm:flex-row sm:justify-end'>
                <button
                  type='button'
                  onClick={cerrar}
                  disabled={isUploading}
                  className='rounded-lg px-4 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-200/70 disabled:opacity-50 dark:text-slate-300 dark:hover:bg-slate-800'
                >
                  Cancelar
                </button>
                <button
                  type='button'
                  onClick={handleSubmit}
                  disabled={!puedeSubir}
                  className='inline-flex items-center justify-center gap-2 rounded-lg bg-[#c62828] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#a81f22] disabled:cursor-not-allowed disabled:opacity-50'
                >
                  {isUploading ? (
                    <>
                      <Loader2 className='h-4 w-4 animate-spin' />
                      Subiendo…
                    </>
                  ) : (
                    <>
                      <Upload className='h-4 w-4' />
                      Subir documento
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  )

  // Portal para evitar problemas de z-index y posicionamiento
  return typeof window !== 'undefined'
    ? createPortal(modalContent, document.body)
    : null
}
