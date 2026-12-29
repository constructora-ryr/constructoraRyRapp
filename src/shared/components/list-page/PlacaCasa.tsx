import type { ReactNode } from 'react'

import { cn } from '@/shared/utils/helpers'

/**
 * Placa oscura con el código de la casa ("A1"), como la nomenclatura en la
 * puerta. Dentro de una fila (`group`) se pone roja al pasar el cursor.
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
        'flex h-9 min-w-9 flex-shrink-0 items-center justify-center rounded-lg bg-zinc-900 px-1.5 font-[family-name:var(--font-jakarta)] text-sm font-bold text-white transition-colors group-hover:bg-[#c62828] dark:bg-white dark:text-zinc-900 dark:group-hover:bg-red-500 dark:group-hover:text-white',
        className
      )}
    >
      {children}
    </span>
  )
}
