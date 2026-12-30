'use client'

/** Estados del panel de vista previa: cargando y avisos (error / sin archivo) */

import type { ReactNode } from 'react'

import { ImageIcon, type LucideIcon } from 'lucide-react'

import { cn } from '@/shared/utils/helpers'

const btnAviso =
  'inline-flex min-h-10 items-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 dark:focus-visible:ring-white dark:focus-visible:ring-offset-slate-900'
export const btnAvisoPrimario = `${btnAviso} bg-zinc-900 text-white hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-slate-200`
export const btnAvisoSecundario = `${btnAviso} border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700`

const RENGLONES = ['w-2/3', 'w-full', 'w-11/12', 'w-full', 'w-3/4']

/** Silueta de lo que está por aparecer: una hoja o una imagen */
export function VisorCargando({
  label,
  forma = 'hoja',
}: {
  label: string
  forma?: 'hoja' | 'imagen'
}) {
  return (
    <div
      role='status'
      className='absolute inset-0 flex flex-col items-center gap-4 overflow-hidden px-6 pb-20 pt-6'
    >
      <div
        aria-hidden
        className={cn(
          'min-h-0 max-w-full flex-1 rounded-sm bg-white shadow-lg shadow-slate-900/10 ring-1 ring-slate-900/5 dark:bg-slate-800 dark:ring-white/10',
          forma === 'hoja' ? 'aspect-[1/1.3]' : 'aspect-[4/3]'
        )}
      >
        {forma === 'imagen' ? (
          <div className='flex h-full items-center justify-center text-slate-300 motion-safe:animate-pulse dark:text-slate-600'>
            <ImageIcon className='h-14 w-14' />
          </div>
        ) : (
          <div className='space-y-[8%] p-[9%] motion-safe:animate-pulse'>
            <div className='h-6 w-2/5 rounded bg-slate-300 dark:bg-slate-600' />
            {[0, 1].map(b => (
              <div key={b} className='space-y-3'>
                {RENGLONES.map((w, i) => (
                  <div
                    key={i}
                    className={cn(
                      'h-2.5 rounded-full bg-slate-200 dark:bg-slate-700',
                      w
                    )}
                  />
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
      <p className='flex-shrink-0 text-sm font-medium text-slate-700 dark:text-slate-300'>
        {label}
      </p>
    </div>
  )
}

export function VisorAviso({
  icon: Icon,
  tono,
  titulo,
  descripcion,
  children,
}: {
  icon: LucideIcon
  tono: 'error' | 'neutro'
  titulo: string
  descripcion: string
  /** Botones de acción */
  children?: ReactNode
}) {
  return (
    <div className='absolute inset-0 flex flex-col items-center justify-center px-6 pb-12 text-center md:px-20'>
      <span
        className={cn(
          'mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm ring-1 dark:bg-slate-800',
          tono === 'error'
            ? 'text-[#c62828] ring-red-200 dark:text-red-400 dark:ring-red-900'
            : 'text-slate-500 ring-slate-300 dark:text-slate-400 dark:ring-slate-700'
        )}
      >
        <Icon className='h-7 w-7' />
      </span>
      <p className='text-base font-semibold text-slate-900 dark:text-white'>
        {titulo}
      </p>
      <p className='mt-1 max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-400'>
        {descripcion}
      </p>
      {children ? (
        <div className='mt-5 flex flex-wrap justify-center gap-2'>
          {children}
        </div>
      ) : null}
    </div>
  )
}
