'use client'

/**
 * Evento del historial: ficha de color, título, descripción, quién y cuándo,
 * y acciones (detalle, ocultar, editar/eliminar nota).
 */

import { useState } from 'react'

import { Clock, Eye, EyeOff, Pencil, Star, Trash2 } from 'lucide-react'

import type { EventoHistorialHumanizado } from '@/modules/clientes/types/historial.types'
import { ACCION_TARJETA } from '@/shared/components/detalle'
import { RichTextContent } from '@/shared/components/rich-text/RichTextContent'
import { cn } from '@/shared/utils/helpers'

import {
  colorAccion,
  etiquetaAccion,
  horaEvento,
  partesDescripcion,
  tonoEvento,
} from './tono-evento'
import { UsuarioEvento } from './UsuarioEvento'

export interface AccionesEvento {
  onVerDetalle: (evento: EventoHistorialHumanizado) => void
  onEditarNota?: (notaId: string) => void
  onEliminarNota?: (notaId: string) => void
  notasEditables?: Set<string>
  /** Solo admins */
  onOcultarEvento?: (eventoId: string) => Promise<void>
  onRestaurarEvento?: (eventoId: string) => Promise<void>
}

const btnIcono =
  'flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#c62828] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c62828] disabled:opacity-50 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white'

/** Ficha con el ícono del evento, con el corte diagonal de la marca */
export function FichaEvento({ evento }: { evento: EventoHistorialHumanizado }) {
  const Icono = evento.icono
  return (
    <span
      aria-hidden
      className={cn(
        'flex h-8 w-10 flex-shrink-0 items-center rounded-l-lg pl-2.5 text-white [clip-path:polygon(0_0,100%_0,calc(100%-8px)_100%,0_100%)]',
        tonoEvento(evento.color)
      )}
    >
      <Icono className='h-4 w-4' strokeWidth={2.25} />
    </span>
  )
}

export function EventoCard({
  evento,
  acciones,
}: {
  evento: EventoHistorialHumanizado
  acciones: AccionesEvento
}) {
  const [procesando, setProcesando] = useState(false)
  const esNota = evento.metadata?.esNota === true
  const esImportante = evento.metadata?.esImportante === true
  const notaId = evento.metadata?.notaId as string | undefined
  const puedeEditarNota = !!notaId && !!acciones.notasEditables?.has(notaId)
  const oculto = evento.oculto === true
  const partes = esNota ? null : partesDescripcion(evento.descripcion)

  const alternarOculto = async () => {
    const accion = oculto
      ? acciones.onRestaurarEvento
      : acciones.onOcultarEvento
    if (!accion) return
    setProcesando(true)
    await accion(evento.id)
    setProcesando(false)
  }

  return (
    <li
      id={esNota && notaId ? `evento-${notaId}` : undefined}
      className={cn(
        'flex gap-3 px-4 py-3 sm:px-5',
        esImportante && 'bg-amber-50 dark:bg-amber-500/10',
        oculto && 'opacity-50'
      )}
    >
      <FichaEvento evento={evento} />

      <div className='min-w-0 flex-1'>
        <div className='flex flex-wrap items-center justify-between gap-x-4 gap-y-1'>
          <h4 className='text-sm font-semibold text-slate-900 dark:text-white'>
            {evento.titulo}
          </h4>
          <p className='flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] tabular-nums text-slate-600 dark:text-slate-400'>
            <span
              className={cn(
                'inline-flex items-center gap-1 rounded-md px-1.5 font-medium',
                colorAccion(evento.accion, esNota, esImportante)
              )}
            >
              {esImportante ? (
                <Star className='h-3.5 w-3.5 fill-current' />
              ) : null}
              {etiquetaAccion(evento.accion, esNota, esImportante)}
              {oculto ? ' (oculto)' : ''}
            </span>
            <span className='inline-flex items-center gap-1.5'>
              <Clock aria-hidden className='h-3.5 w-3.5' />
              <time dateTime={evento.fecha}>{horaEvento(evento.fecha)}</time>
            </span>
          </p>
        </div>

        {esNota ? (
          <div className='mt-1 line-clamp-3 max-w-[75ch] text-sm text-slate-700 dark:text-slate-300'>
            <RichTextContent html={evento.descripcion ?? ''} />
          </div>
        ) : partes ? (
          <dl className='mt-1 flex flex-wrap gap-x-5 gap-y-0.5 text-sm'>
            {partes.map(({ etiqueta, valor }) => (
              <div key={etiqueta} className='flex flex-wrap gap-x-1.5'>
                <dt className='text-slate-600 dark:text-slate-400'>
                  {etiqueta}
                </dt>
                <dd className='font-semibold tabular-nums text-slate-800 dark:text-slate-100'>
                  {valor}
                </dd>
              </div>
            ))}
          </dl>
        ) : evento.descripcion ? (
          <p className='mt-1 line-clamp-2 max-w-[75ch] break-words text-sm text-slate-600 dark:text-slate-300'>
            {evento.descripcion}
          </p>
        ) : null}

        <div className='mt-1 flex flex-wrap items-center justify-between gap-x-2'>
          <UsuarioEvento usuario={evento.usuario} />
          <div className='ml-auto flex flex-shrink-0 items-center'>
            {esNota && puedeEditarNota ? (
              <>
                <button
                  type='button'
                  onClick={() => acciones.onEditarNota?.(notaId)}
                  aria-label='Editar nota'
                  title='Editar nota'
                  className={btnIcono}
                >
                  <Pencil className='h-4 w-4' />
                </button>
                <button
                  type='button'
                  onClick={() => acciones.onEliminarNota?.(notaId)}
                  aria-label='Eliminar nota'
                  title='Eliminar nota'
                  className={btnIcono}
                >
                  <Trash2 className='h-4 w-4' />
                </button>
              </>
            ) : null}
            {!esNota &&
            (oculto ? acciones.onRestaurarEvento : acciones.onOcultarEvento) ? (
              <button
                type='button'
                onClick={alternarOculto}
                disabled={procesando}
                aria-label={oculto ? 'Restaurar evento' : 'Ocultar evento'}
                title={
                  oculto ? 'Restaurar en el historial' : 'Ocultar del historial'
                }
                className={btnIcono}
              >
                {oculto ? (
                  <Eye className='h-4 w-4' />
                ) : (
                  <EyeOff className='h-4 w-4' />
                )}
              </button>
            ) : null}
            <button
              type='button'
              onClick={() => acciones.onVerDetalle(evento)}
              className={cn(ACCION_TARJETA, '-mr-3')}
            >
              {esNota ? 'Ver nota' : 'Ver detalle'}
            </button>
          </div>
        </div>
      </div>
    </li>
  )
}
