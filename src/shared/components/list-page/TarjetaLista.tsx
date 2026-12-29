'use client'

import type { ReactNode } from 'react'

import { cn } from '@/shared/utils/helpers'

/** Fila de una lista en celular: tarjeta que abre el detalle al tocarla */
export function TarjetaLista({
  onAbrir,
  children,
}: {
  onAbrir?: () => void
  children: ReactNode
}) {
  return (
    <li>
      <div
        role={onAbrir ? 'button' : undefined}
        tabIndex={onAbrir ? 0 : undefined}
        onClick={onAbrir}
        onKeyDown={e => {
          if (!onAbrir || (e.key !== 'Enter' && e.key !== ' ')) return
          e.preventDefault()
          onAbrir()
        }}
        className={cn(
          'group space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700/60 dark:bg-slate-800/60',
          onAbrir &&
            'cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c62828] active:bg-slate-50 dark:active:bg-slate-700/40'
        )}
      >
        {children}
      </div>
    </li>
  )
}
