/**
 * Piezas de los pasos del formulario de cliente: grupo de opciones tipo
 * chip, indicador de documento repetido y etiqueta de campo opcional.
 */

'use client'

import { CheckCircle2, ExternalLink, Loader2, XCircle } from 'lucide-react'

import Link from 'next/link'

import { cn } from '@/lib/utils'
import { getShortId } from '@/lib/utils/slug.utils'
import { CAMPO, OPCION } from '@/shared/components/accordion-wizard'

import type { EstadoDocumento } from '../../hooks/useVerificacionDocumento'

export function TituloGrupo({
  children,
  requerido = false,
  ayuda,
}: {
  children: string
  requerido?: boolean
  ayuda?: string
}) {
  return (
    <div className='flex flex-wrap items-baseline justify-between gap-x-3'>
      <p className={CAMPO.etiqueta}>
        {children}
        {requerido ? (
          <span className={CAMPO.obligatorio}>*</span>
        ) : (
          <span className={CAMPO.opcional}> (opcional)</span>
        )}
      </p>
      {ayuda ? <p className={cn(CAMPO.ayuda, 'mb-1.5 mt-0')}>{ayuda}</p> : null}
    </div>
  )
}

/** Opciones como chips; `permitirVacio`: tocar la elegida la quita */
export function OpcionesChip({
  opciones,
  valor,
  onCambiar,
  permitirVacio = false,
  etiqueta,
}: {
  opciones: { valor: string; label: string; detalle?: string }[]
  valor: string
  onCambiar: (valor: string) => void
  permitirVacio?: boolean
  etiqueta: string
}) {
  return (
    <div
      role='radiogroup'
      aria-label={etiqueta}
      className='flex flex-wrap gap-2'
    >
      {opciones.map(o => {
        const activa = o.valor === valor
        return (
          <button
            key={o.valor}
            type='button'
            role='radio'
            aria-checked={activa}
            title={o.detalle}
            onClick={() => onCambiar(activa && permitirVacio ? '' : o.valor)}
            className={cn(
              'min-h-10 rounded-lg px-3 py-1.5 text-left text-sm font-medium',
              OPCION.base,
              activa ? OPCION.elegida : OPCION.libre
            )}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

export function IndicadorDocumento({ estado }: { estado: EstadoDocumento }) {
  switch (estado.estado) {
    case 'verificando':
      return (
        <span className='flex items-center gap-1 text-[13px]'>
          <Loader2 className='h-3.5 w-3.5 animate-spin' />
          Verificando…
        </span>
      )
    case 'libre':
      return (
        <span className='flex items-center gap-1 text-[13px] font-medium text-emerald-700 dark:text-emerald-400'>
          <CheckCircle2 className='h-3.5 w-3.5' />
          Documento disponible
        </span>
      )
    case 'duplicado':
      return (
        <span className='flex flex-wrap items-center gap-1 text-[13px] font-medium text-red-700 dark:text-red-400'>
          <XCircle className='h-3.5 w-3.5' />
          Ya registrado: {estado.nombre}
          <Link
            href={`/clientes/${getShortId(estado.id)}`}
            target='_blank'
            className='inline-flex items-center gap-0.5 underline underline-offset-2'
          >
            ver
            <ExternalLink className='h-3 w-3' />
          </Link>
        </span>
      )
    default:
      return null
  }
}
