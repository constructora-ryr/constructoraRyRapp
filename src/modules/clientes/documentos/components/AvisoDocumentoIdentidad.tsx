'use client'

/**
 * Aviso del documento de identidad del cliente, igual en "Información
 * general" y en "Documentos":
 * - Falta la cédula: qué bloquea y el botón para resolverlo (rojo si ya hay
 *   una venta en curso).
 * - Ya la tiene (y no hay venta): "listo para asignar vivienda".
 */

import type { LucideIcon } from 'lucide-react'
import { CheckCircle2, IdCard } from 'lucide-react'

import { BotonPrincipal } from '@/shared/components/list-page'
import { cn } from '@/shared/utils/helpers'

interface AvisoDocumentoIdentidadProps {
  tieneDocumento: boolean
  /** Hay una negociación activa: el aviso es más urgente */
  ventaEnCurso: boolean
  accion?: { texto: string; icon?: LucideIcon; onClick: () => void }
}

const CAJA = 'rounded-2xl px-4 py-3 ring-1 ring-inset sm:px-5'
const FICHA =
  'flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-white'

export function AvisoDocumentoIdentidad({
  tieneDocumento,
  ventaEnCurso,
  accion,
}: AvisoDocumentoIdentidadProps) {
  if (tieneDocumento) {
    if (ventaEnCurso) return null
    return (
      <p
        className={cn(
          CAJA,
          'flex items-center gap-3 bg-emerald-50 text-sm text-slate-700 ring-emerald-200 dark:bg-emerald-950/30 dark:text-slate-200 dark:ring-emerald-900'
        )}
      >
        <span
          aria-hidden
          className={cn(FICHA, 'from-emerald-500 to-emerald-700')}
        >
          <CheckCircle2 className='h-4 w-4' />
        </span>
        <span>
          <strong className='text-slate-900 dark:text-white'>
            Listo para asignar vivienda.
          </strong>{' '}
          El documento de identidad ya está cargado; usa “Asignar vivienda”
          arriba.
        </span>
      </p>
    )
  }

  return (
    <div
      role='status'
      className={cn(
        CAJA,
        'flex flex-col gap-4 sm:flex-row sm:items-center',
        ventaEnCurso
          ? 'bg-red-50 ring-red-200 dark:bg-red-950/40 dark:ring-red-900'
          : 'bg-amber-50 ring-amber-200 dark:bg-amber-950/30 dark:ring-amber-900'
      )}
    >
      <div className='flex min-w-0 flex-1 items-start gap-3'>
        <span
          aria-hidden
          className={cn(
            FICHA,
            ventaEnCurso
              ? 'from-[#d42f2f] to-[#8e1620]'
              : 'from-amber-500 to-orange-600'
          )}
        >
          <IdCard className='h-4 w-4' />
        </span>
        <div className='min-w-0'>
          <h3 className='text-sm font-bold text-slate-900 dark:text-white'>
            {ventaEnCurso
              ? 'Falta la cédula y la venta ya está en curso'
              : 'Falta el documento de identidad'}
          </h3>
          <p className='mt-0.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300'>
            {ventaEnCurso
              ? 'Este cliente ya tiene una vivienda asignada. Sube su cédula o pasaporte para completar el expediente.'
              : 'Sube la cédula o el pasaporte del cliente. Es el requisito para poder asignarle una vivienda.'}
          </p>
        </div>
      </div>
      {accion ? (
        <BotonPrincipal
          variante='marca'
          icon={accion.icon}
          onClick={accion.onClick}
        >
          {accion.texto}
        </BotonPrincipal>
      ) : null}
    </div>
  )
}
