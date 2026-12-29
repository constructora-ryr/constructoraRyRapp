import type { ReactNode } from 'react'

import { cn } from '@/shared/utils/helpers'

/**
 * Placa clara con el código de la casa ("A1"), como la nomenclatura en la
 * puerta. Se repite en cada fila, por eso no lleva fondo fuerte; dentro de una
 * fila (`group`) se pone roja al pasar el cursor.
 */
export function PlacaCasa({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <span
      className={cn(
        'flex h-9 min-w-9 flex-shrink-0 items-center justify-center rounded-lg border border-slate-300 bg-white px-1.5 font-[family-name:var(--font-jakarta)] text-sm font-bold text-slate-900 transition-colors group-hover:border-[#c62828] group-hover:bg-[#c62828] group-hover:text-white dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:group-hover:border-red-500 dark:group-hover:bg-red-500',
        className
      )}
    >
      {children}
    </span>
  )
}
