'use client'

/**
 * Ráfaga: varias acciones iguales seguidas de la misma persona (p.ej. 12
 * documentos cargados) en un solo renglón que se expande.
 */

import { useState } from 'react'

import { ChevronDown, ChevronRight } from 'lucide-react'

import type { EventoHistorialHumanizado } from '@/modules/clientes/types/historial.types'
import { cn } from '@/shared/utils/helpers'

import { FichaEvento } from './EventoCard'
import { horaEvento, resumenCorto, tituloRafaga } from './tono-evento'
import { UsuarioEvento } from './UsuarioEvento'

/** Cuántos nombres se muestran antes de "y N más" */
const VISTA_PREVIA = 2

export function RafagaCard({
  eventos,
  onVerDetalle,
}: {
  eventos: EventoHistorialHumanizado[]
  onVerDetalle: (evento: EventoHistorialHumanizado) => void
}) {
  const [abierta, setAbierta] = useState(false)
  const primero = eventos[0]
  // Ordenados del más reciente al más antiguo
  const desde = horaEvento(eventos[eventos.length - 1].fecha)
  const hasta = horaEvento(primero.fecha)
  const resto = eventos.length - VISTA_PREVIA

  return (
    <li>
      <button
        type='button'
        onClick={() => setAbierta(v => !v)}
        aria-expanded={abierta}
        className='flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#c62828] dark:hover:bg-slate-700/30 sm:px-5'
      >
        <FichaEvento evento={primero} />
        <span className='min-w-0 flex-1'>
          <span className='flex flex-wrap items-baseline justify-between gap-x-4'>
            <span className='text-sm font-semibold text-slate-900 dark:text-white'>
              {tituloRafaga(primero.tipo, primero.titulo, eventos.length)}
            </span>
            <span className='text-sm tabular-nums text-slate-600 dark:text-slate-400'>
              {desde === hasta ? hasta : `${desde} a ${hasta}`}
            </span>
          </span>
          {abierta ? null : (
            <span className='mt-1 block break-words text-sm text-slate-600 dark:text-slate-300'>
              {eventos
                .slice(0, VISTA_PREVIA)
                .map(e => resumenCorto(e.descripcion || e.titulo))
                .join(', ')}
              {resto > 0 ? ` y ${resto} más` : ''}
            </span>
          )}
          <span className='mt-2 flex items-center justify-between gap-3'>
            <UsuarioEvento usuario={primero.usuario} />
            <span className='flex flex-shrink-0 items-center gap-1 text-sm font-semibold text-[#c62828] dark:text-red-400'>
              {abierta ? 'Ocultar' : 'Ver todos'}
              <ChevronDown
                className={cn(
                  'h-4 w-4 transition-transform',
                  abierta && 'rotate-180'
                )}
              />
            </span>
          </span>
        </span>
      </button>

      {abierta ? (
        <ul className='border-t border-slate-200 bg-slate-50 py-1 dark:border-slate-700/60 dark:bg-slate-900/40'>
          {eventos.map(evento => (
            <li key={evento.id}>
              <button
                type='button'
                onClick={() => onVerDetalle(evento)}
                className='group flex min-h-11 w-full items-center gap-3 px-4 py-2 text-left text-sm transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#c62828] dark:hover:bg-slate-700/40 sm:pl-[4.5rem] sm:pr-5'
              >
                <span className='flex-shrink-0 whitespace-nowrap tabular-nums text-slate-600 dark:text-slate-400'>
                  {horaEvento(evento.fecha)}
                </span>
                <span className='min-w-0 flex-1 break-words font-medium text-slate-800 dark:text-slate-200'>
                  {resumenCorto(evento.descripcion || evento.titulo)}
                </span>
                <ChevronRight className='h-4 w-4 flex-shrink-0 text-slate-400 group-hover:text-[#c62828] dark:group-hover:text-red-400' />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  )
}
