/**
 * Confirma los cambios de un documento: valor anterior y nuevo de cada dato
 */

'use client'

import { motion } from 'framer-motion'
import { ArrowRight, CheckCircle2, Loader2, X } from 'lucide-react'

import { formatDateCompact } from '@/lib/utils/date.utils'

import type { ResumenCambiosDocumento } from '../../hooks/useDetectarCambiosDocumento'

interface ConfirmarCambiosDocumentoModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  cambios: ResumenCambiosDocumento
  isLoading?: boolean
  nombreCategoria?: string
}

export function ConfirmarCambiosDocumentoModal({
  isOpen,
  onClose,
  onConfirm,
  cambios,
  isLoading = false,
  nombreCategoria,
}: ConfirmarCambiosDocumentoModalProps) {
  if (!isOpen) {
    return null
  }

  const formatValue = (campo: string, valor: string | null) => {
    if (
      !valor ||
      valor === 'Sin fecha' ||
      valor === 'Sin categoría' ||
      valor === 'Sin descripción' ||
      valor === 'Sin vencimiento'
    ) {
      return valor
    }

    // Si es una fecha ISO, formatearla
    if (campo.includes('fecha') && valor.includes('-')) {
      try {
        return formatDateCompact(valor)
      } catch {
        return valor
      }
    }

    // Si es categoría, mostrar nombre legible
    if (campo === 'categoria_id' && nombreCategoria) {
      return nombreCategoria
    }

    return valor
  }

  return (
    <div className='fixed inset-0 z-[60] flex items-center justify-center p-4'>
      {/* Overlay */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className='absolute inset-0 bg-slate-950/70'
        onClick={() => {
          if (!isLoading) onClose()
        }}
      />

      {/* Modal - Compacto */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 16 }}
        className='relative max-h-[90vh] w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-900'
        onClick={e => e.stopPropagation()}
      >
        {/* Header - Compacto */}
        <div className='relative bg-gradient-to-br from-[#d42f2f] via-[#c62828] to-[#8e1620] px-4 py-3'>
          <div className='relative z-10 flex items-center justify-between'>
            <div className='flex items-center gap-2.5'>
              <div>
                <h3 className='text-base font-bold text-white'>
                  Revisa los cambios
                </h3>
                <p className='text-sm text-white/90'>
                  {cambios.totalCambios}{' '}
                  {cambios.totalCambios === 1 ? 'dato cambia' : 'datos cambian'}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              disabled={isLoading}
              className='rounded-lg p-1.5 text-white/90 transition-all hover:bg-white/20 hover:text-white disabled:opacity-50'
            >
              <X className='h-5 w-5' />
            </button>
          </div>
        </div>

        {/* Body con scroll - Compacto */}
        <div className='max-h-[calc(90vh-140px)] overflow-y-auto p-5'>
          <dl className='divide-y divide-slate-200 dark:divide-slate-700/60'>
            {cambios.cambios.map(cambio => (
              <div key={cambio.campo} className='py-3 first:pt-0 last:pb-0'>
                <dt className='text-sm text-slate-600 dark:text-slate-400'>
                  {cambio.label}
                </dt>
                <dd className='mt-1 grid gap-1 text-[15px] sm:grid-cols-[1fr_auto_1fr] sm:items-start sm:gap-3'>
                  <span className='break-words text-slate-600 line-through decoration-slate-400 dark:text-slate-400'>
                    {formatValue(cambio.campo, cambio.valorAnterior)}
                  </span>
                  <ArrowRight
                    aria-label='cambia a'
                    className='h-4 w-4 rotate-90 text-slate-500 sm:mt-1 sm:rotate-0'
                  />
                  <span className='break-words font-semibold text-slate-900 dark:text-white'>
                    {formatValue(cambio.campo, cambio.valorNuevo)}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Footer fijo - Compacto */}
        <div className='sticky bottom-0 border-t border-slate-200 bg-white px-5 py-4 dark:border-slate-700 dark:bg-slate-900'>
          <div className='flex flex-col items-stretch justify-between gap-2 sm:flex-row sm:items-center'>
            <p className='text-sm text-slate-600 dark:text-slate-400'>
              ¿Confirmas estos cambios?
            </p>
            <div className='flex items-center gap-2'>
              <button
                type='button'
                onClick={onClose}
                disabled={isLoading}
                className='flex-1 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-all hover:bg-slate-200 disabled:opacity-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700 sm:flex-none'
              >
                Cancelar
              </button>
              <button
                type='button'
                onClick={onConfirm}
                disabled={isLoading}
                className='flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#c62828] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#a81f22] disabled:opacity-90 sm:flex-none'
              >
                {isLoading ? (
                  <>
                    <Loader2 className='h-4 w-4 animate-spin' />
                    <span>Guardando...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className='h-4 w-4' />
                    <span>Guardar cambios</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
