'use client'

import { useCallback, useEffect, useState } from 'react'

import { usePathname } from 'next/navigation'

import { useLocalStorage } from '@/shared/hooks'

/**
 * Estado del menú lateral.
 * - Escritorio (lg+): abierto o contraído, se recuerda en el navegador.
 * - Celular y tablet: cajón que abre la barra superior; no se recuerda y se
 *   cierra solo al cambiar de página.
 */
export function useSidebar() {
  const [isExpanded, setIsExpanded] = useLocalStorage(
    'ryr-sidebar-expanded',
    true
  )
  const [cajonAbierto, setCajonAbierto] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const pathname = usePathname()

  useEffect(() => {
    setCajonAbierto(false)
    setSearchQuery('')
  }, [pathname])

  // Si la ventana crece hasta escritorio, el cajón ya no aplica
  useEffect(() => {
    const media = window.matchMedia('(min-width: 1024px)')
    const cerrar = () => {
      if (media.matches) setCajonAbierto(false)
    }
    media.addEventListener('change', cerrar)
    return () => media.removeEventListener('change', cerrar)
  }, [])

  /**
   * Ruta más específica que coincide con la actual (la de más segmentos):
   * en /admin/procesos gana '/admin/procesos' sobre '/admin'.
   */
  const getMostSpecificMatch = useCallback(
    (items: { href: string }[]): string | null => {
      const segmentos = (href: string) => href.split('/').filter(Boolean).length
      return items
        .filter(({ href }) =>
          href === '/'
            ? pathname === '/'
            : pathname === href || pathname.startsWith(href + '/')
        )
        .reduce<
          string | null
        >((mejor, { href }) => (mejor === null || segmentos(href) > segmentos(mejor) ? href : mejor), null)
    },
    [pathname]
  )

  return {
    isExpanded,
    toggleSidebar: () => setIsExpanded(prev => !prev),
    cajonAbierto,
    setCajonAbierto,
    searchQuery,
    setSearchQuery,
    pathname,
    getMostSpecificMatch,
  }
}
