'use client'

import { useEffect, useRef } from 'react'

import type { LucideIcon } from 'lucide-react'
import { AlertTriangle } from 'lucide-react'

import { cn } from '@/shared/utils/helpers'

export interface TabDetalle<T extends string> {
  id: T
  label: string
  icon: LucideIcon
  /** Contador (se oculta si es 0 o null) */
  count?: number | null
  /** Aviso (p.ej. falta la cédula) */
  alerta?: string | null
}

interface DetalleTabsProps<T extends string> {
  tabs: TabDetalle<T>[]
  activa: T
  onCambiar: (tab: T) => void
  /** Nombre accesible de la lista de pestañas */
  etiqueta: string
}

/**
 * Pestañas de las páginas de detalle: la activa en negro con la línea roja de
 * la marca, iguales en todos los módulos.
 */
export function DetalleTabs<T extends string>({
  tabs,
  activa,
  onCambiar,
  etiqueta,
}: DetalleTabsProps<T>) {
  const tira = useRef<HTMLDivElement>(null)

  // En celular la tira se desliza: la pestaña activa siempre queda a la vista
  useEffect(() => {
    const el = tira.current
    const tab = el?.querySelector<HTMLElement>('[aria-selected="true"]')
    if (!el || !tab) return
    const dx =
      tab.getBoundingClientRect().left -
      el.getBoundingClientRect().left -
      (el.clientWidth - tab.offsetWidth) / 2
    el.scrollTo({ left: el.scrollLeft + dx })
  }, [activa])

  return (
    <div
      ref={tira}
      className='-mx-4 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden'
    >
      <div
        role='tablist'
        aria-label={etiqueta}
        className='inline-flex min-w-full gap-1 rounded-xl bg-white p-1 shadow-sm ring-1 ring-inset ring-slate-200 dark:bg-slate-800/60 dark:shadow-none dark:ring-slate-700/60'
      >
        {tabs.map(tab => {
          const Icon = tab.icon
          const esActiva = activa === tab.id
          return (
            <button
              key={tab.id}
              type='button'
              role='tab'
              aria-selected={esActiva}
              aria-controls={`panel-${tab.id}`}
              onClick={() => onCambiar(tab.id)}
              className={cn(
                'relative flex min-h-10 flex-shrink-0 items-center gap-2 overflow-hidden whitespace-nowrap rounded-lg px-3.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c62828]',
                esActiva
                  ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-700/60 dark:hover:text-white'
              )}
            >
              <Icon className='h-4 w-4' />
              {tab.label}
              {tab.count ? (
                <span
                  className={cn(
                    'min-w-[1.375rem] rounded-md px-1.5 py-0.5 text-center text-xs font-bold tabular-nums',
                    esActiva
                      ? 'bg-white/20 dark:bg-zinc-900/10'
                      : 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200'
                  )}
                >
                  {tab.count}
                </span>
              ) : null}
              {tab.alerta ? (
                <span
                  title={tab.alerta}
                  className='flex h-5 w-5 items-center justify-center rounded-md bg-amber-400 text-zinc-900'
                >
                  <AlertTriangle className='h-3.5 w-3.5' />
                  <span className='sr-only'>{tab.alerta}</span>
                </span>
              ) : null}
              {esActiva ? (
                <span
                  aria-hidden
                  className='absolute inset-x-0 bottom-0 h-0.5 bg-[#c62828]'
                />
              ) : null}
            </button>
          )
        })}
      </div>
    </div>
  )
}
