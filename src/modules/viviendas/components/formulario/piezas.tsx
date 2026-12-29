/**
 * Piezas comunes de los pasos del formulario de vivienda (crear y editar):
 * mensaje de error de campo y etiqueta.
 */

'use client'

import type { ReactNode } from 'react'

import { motion } from 'framer-motion'
import { AlertCircle } from 'lucide-react'

import { CAMPO } from '@/shared/components/accordion-wizard'

export function ErrorCampo({ mensaje }: { mensaje?: string }) {
  if (!mensaje) return null
  return (
    <motion.p
      role='alert'
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      className={CAMPO.error}
    >
      <AlertCircle className='mt-px h-4 w-4 flex-shrink-0' aria-hidden />
      {mensaje}
    </motion.p>
  )
}

export function EtiquetaCampo({
  htmlFor,
  children,
  requerido = true,
  extra,
}: {
  htmlFor?: string
  children: ReactNode
  requerido?: boolean
  /** Contenido a la derecha de la etiqueta (contador, estado…) */
  extra?: ReactNode
}) {
  return (
    <div className='flex flex-wrap items-baseline justify-between gap-x-3'>
      <label htmlFor={htmlFor} className={CAMPO.etiqueta}>
        {children}
        {requerido ? <span className={CAMPO.obligatorio}>*</span> : null}
      </label>
      {extra}
    </div>
  )
}
