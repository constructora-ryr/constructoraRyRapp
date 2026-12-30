'use client'

/**
 * Aviso de la pestaña Negociación (descuadre, devolución, documentos…):
 * mismo formato para todos: ícono, título, texto y acción.
 */

import type { ReactNode } from 'react'

import type { LucideIcon } from 'lucide-react'

import { cn } from '@/shared/utils/helpers'

const TONOS = {
  rojo: {
    caja: 'bg-red-50 ring-red-200 dark:bg-red-950/40 dark:ring-red-900',
    icono: 'text-[#c62828] dark:text-red-400',
    boton: 'bg-[#c62828] text-white hover:bg-[#a81f22]',
  },
  ambar: {
    caja: 'bg-amber-50 ring-amber-200 dark:bg-amber-950/30 dark:ring-amber-900',
    icono: 'text-amber-600 dark:text-amber-400',
    boton:
      'bg-zinc-900 text-white hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-slate-200',
  },
  verde: {
    caja: 'bg-emerald-50 ring-emerald-200 dark:bg-emerald-950/30 dark:ring-emerald-900',
    icono: 'text-emerald-600 dark:text-emerald-400',
    boton:
      'bg-zinc-900 text-white hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-slate-200',
  },
} as const

export type TonoAviso = keyof typeof TONOS

interface AvisoNegociacionProps {
  tono: TonoAviso
  icon: LucideIcon
  titulo: ReactNode
  texto?: ReactNode
  accion?: {
    label: string
    icon?: LucideIcon
    onClick?: () => void
    href?: string
  }
  /** Acción de menos peso, al lado de la principal */
  secundaria?: { label: string; icon?: LucideIcon; onClick: () => void }
}

export function AvisoNegociacion({
  tono,
  icon: Icon,
  titulo,
  texto,
  accion,
  secundaria,
}: AvisoNegociacionProps) {
  const t = TONOS[tono]
  const AccionIcono = accion?.icon
  const SecundariaIcono = secundaria?.icon
  const claseBoton = cn(
    'inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2',
    t.boton
  )
  return (
    <div
      className={cn(
        'flex flex-col gap-3 rounded-xl p-4 ring-1 ring-inset sm:flex-row sm:items-center',
        t.caja
      )}
    >
      <div className='flex min-w-0 flex-1 items-start gap-3'>
        <Icon
          aria-hidden
          className={cn('mt-0.5 h-5 w-5 flex-shrink-0', t.icono)}
        />
        <div className='min-w-0'>
          <p className='text-[15px] font-bold text-slate-900 dark:text-white'>
            {titulo}
          </p>
          {texto ? (
            <p className='mt-0.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300'>
              {texto}
            </p>
          ) : null}
        </div>
      </div>
      {secundaria ? (
        <button
          type='button'
          onClick={secundaria.onClick}
          className='inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 dark:text-slate-200 dark:hover:bg-white/10 max-sm:order-last'
        >
          {SecundariaIcono ? <SecundariaIcono className='h-4 w-4' /> : null}
          {secundaria.label}
        </button>
      ) : null}
      {accion ? (
        accion.href ? (
          <a
            href={accion.href}
            target='_blank'
            rel='noopener noreferrer'
            className={claseBoton}
          >
            {AccionIcono ? <AccionIcono className='h-4 w-4' /> : null}
            {accion.label}
          </a>
        ) : (
          <button type='button' onClick={accion.onClick} className={claseBoton}>
            {AccionIcono ? <AccionIcono className='h-4 w-4' /> : null}
            {accion.label}
          </button>
        )
      ) : null}
    </div>
  )
}
