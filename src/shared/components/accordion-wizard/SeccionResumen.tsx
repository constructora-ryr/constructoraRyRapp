/**
 * Bloque del último paso (revisión): lo ingresado en una sección, con
 * "Editar" para volver a ella.
 */

'use client'

import type { ReactNode } from 'react'

import type { LucideIcon } from 'lucide-react'
import { Pencil } from 'lucide-react'

import { cn } from '@/lib/utils'
import { FichaIcono } from '@/shared/components/detalle/TarjetaDetalle'

import { ENLACE } from './accordion-wizard.styles'

export function SeccionResumen({
  titulo,
  icon,
  datos = [],
  insignia,
  onEditar,
  children,
}: {
  titulo: string
  icon: LucideIcon
  datos?: { etiqueta: string; valor?: string | null }[]
  insignia?: string
  onEditar?: () => void
  children?: ReactNode
}) {
  return (
    <section className='py-4 first:pt-0 last:pb-0'>
      <header className='flex min-h-10 items-center gap-3'>
        <FichaIcono icon={icon} />
        <h3 className='min-w-0 flex-1 text-sm font-semibold text-slate-900 dark:text-white'>
          {titulo}
          {insignia ? (
            <span className='ml-2 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-700 dark:text-slate-200'>
              {insignia}
            </span>
          ) : null}
        </h3>
        {onEditar ? (
          <button
            type='button'
            onClick={onEditar}
            aria-label={`Editar ${titulo}`}
            className={cn(ENLACE, '-mr-2.5')}
          >
            <Pencil className='h-4 w-4' aria-hidden />
            Editar
          </button>
        ) : null}
      </header>
      {datos.length ? (
        <dl className='mt-2 grid grid-cols-1 gap-x-6 gap-y-2.5 sm:grid-cols-2 sm:pl-11'>
          {datos.map(d => (
            <div key={d.etiqueta} className='min-w-0'>
              <dt className='text-[13px] leading-snug text-slate-600 dark:text-slate-400'>
                {d.etiqueta}
              </dt>
              <dd
                className={cn(
                  'break-words text-sm leading-snug',
                  d.valor
                    ? 'font-medium text-slate-900 dark:text-white'
                    : 'text-slate-500 dark:text-slate-400'
                )}
              >
                {d.valor || 'Sin registrar'}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}
      {children ? <div className='mt-2 sm:pl-11'>{children}</div> : null}
    </section>
  )
}

/** Contenedor de los bloques: los separa con una línea */
export function ListaResumen({ children }: { children: ReactNode }) {
  return (
    <div className='divide-y divide-slate-200 dark:divide-slate-700/60'>
      {children}
    </div>
  )
}
