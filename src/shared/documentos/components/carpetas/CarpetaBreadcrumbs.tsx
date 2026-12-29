/**
 * CarpetaBreadcrumbs — Navegación de ruta de carpetas.
 * Muestra: Documentos > Carpeta Padre > Carpeta Actual
 */
'use client'

import { ChevronRight } from 'lucide-react'

import type { CarpetaBreadcrumb } from '@/shared/documentos/types/carpeta.types'

interface CarpetaBreadcrumbsProps {
  breadcrumbs: CarpetaBreadcrumb[]
  onNavigate: (carpetaId: string | null) => void
}

export function CarpetaBreadcrumbs({
  breadcrumbs,
  onNavigate,
}: CarpetaBreadcrumbsProps) {
  if (breadcrumbs.length <= 1) return null

  return (
    <nav
      className='flex flex-wrap items-center gap-1 text-sm'
      aria-label='Navegación de carpetas'
    >
      {breadcrumbs.map((crumb, index) => (
        <span key={crumb.id ?? 'root'} className='flex items-center gap-1'>
          {index > 0 ? (
            <ChevronRight className='h-4 w-4 flex-shrink-0 text-slate-400' />
          ) : null}
          {index === breadcrumbs.length - 1 ? (
            <span
              aria-current='page'
              className='px-1 font-semibold text-slate-900 dark:text-white'
            >
              {crumb.nombre}
            </span>
          ) : (
            <button
              type='button'
              onClick={() => onNavigate(crumb.id)}
              className='flex min-h-10 items-center rounded px-1 text-slate-600 underline-offset-4 transition-colors hover:text-[#c62828] hover:underline dark:text-slate-300 dark:hover:text-red-400'
            >
              {crumb.nombre}
            </button>
          )}
        </span>
      ))}
    </nav>
  )
}
