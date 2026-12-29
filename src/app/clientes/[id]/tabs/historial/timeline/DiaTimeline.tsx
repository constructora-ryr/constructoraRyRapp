'use client'

/**
 * Un día del historial: la fecha a un lado (fija al bajar) y sus eventos como
 * renglones de una sola hoja, con las ráfagas agrupadas.
 */

import { useMemo } from 'react'

import type { GrupoEventosPorFecha } from '@/modules/clientes/types/historial.types'
import { agruparRafagas } from '@/modules/clientes/utils/historial-timeline.utils'
import { SUPERFICIE, TITULO_TARJETA } from '@/shared/components/detalle'
import { cn } from '@/shared/utils/helpers'

import { EventoCard, type AccionesEvento } from './EventoCard'
import { RafagaCard } from './RafagaCard'

export function DiaTimeline({
  grupo,
  acciones,
}: {
  grupo: GrupoEventosPorFecha
  acciones: AccionesEvento
}) {
  const items = useMemo(() => agruparRafagas(grupo.eventos), [grupo.eventos])

  return (
    <section
      aria-label={grupo.fechaFormateada}
      className='grid gap-x-6 gap-y-2 lg:grid-cols-[11rem_minmax(0,1fr)]'
    >
      <header className='sticky top-0 z-10 flex items-baseline gap-3 self-start bg-slate-50 py-2 dark:bg-slate-900 lg:block lg:bg-transparent lg:py-3 dark:lg:bg-transparent'>
        <h3 className={cn(TITULO_TARJETA, 'text-sm')}>
          {grupo.fechaFormateada}
        </h3>
        <p className='text-[13px] text-slate-600 dark:text-slate-400 lg:mt-1'>
          {grupo.total} {grupo.total === 1 ? 'evento' : 'eventos'}
        </p>
      </header>

      <ol
        className={cn(
          SUPERFICIE,
          'divide-y divide-slate-200 overflow-hidden dark:divide-slate-700/60'
        )}
      >
        {items.map(item =>
          item.tipo === 'rafaga' ? (
            <RafagaCard
              key={item.id}
              eventos={item.eventos}
              onVerDetalle={acciones.onVerDetalle}
            />
          ) : (
            <EventoCard
              key={item.evento.id}
              evento={item.evento}
              acciones={acciones}
            />
          )
        )}
      </ol>
    </section>
  )
}
