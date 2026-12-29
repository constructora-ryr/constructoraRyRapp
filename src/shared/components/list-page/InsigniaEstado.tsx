import type { LucideIcon } from 'lucide-react'

import { cn } from '@/shared/utils/helpers'

interface InsigniaEstadoProps {
  label: string
  icon: LucideIcon
  /** Degradado del bloque de color (from-… to-…) */
  gradient: string
  /** Fondo suave, texto y anillo del lado del nombre */
  badge?: string
  /** Sobre el panel rojo de un encabezado: fondo blanco en vez de `badge` */
  enMarca?: boolean
  /** Rellenar el ícono (la estrella de Propietario) */
  iconFilled?: boolean
}

/**
 * Estado en las listas de marca: bloque de color sólido con el ícono, cortado
 * en la misma diagonal del encabezado, y el nombre al lado.
 */
export function InsigniaEstado({
  label,
  icon: Icono,
  gradient,
  badge,
  enMarca,
  iconFilled,
}: InsigniaEstadoProps) {
  return (
    <span
      className={cn(
        'inline-flex h-6 items-stretch overflow-hidden whitespace-nowrap rounded-md text-xs font-semibold ring-1 ring-inset',
        enMarca ? 'bg-white text-zinc-900 ring-white' : badge
      )}
    >
      <span
        aria-hidden
        className={cn(
          'flex w-7 items-center bg-gradient-to-br pl-1.5 text-white [clip-path:polygon(0_0,100%_0,calc(100%-6px)_100%,0_100%)]',
          gradient
        )}
      >
        <Icono
          className={cn('h-3.5 w-3.5', iconFilled && 'fill-current')}
          strokeWidth={2.25}
        />
      </span>
      <span className='flex items-center pl-1 pr-2'>{label}</span>
    </span>
  )
}
