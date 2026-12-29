'use client'

import { useMemo } from 'react'

import { usePermisosQuery } from '@/modules/usuarios/hooks/usePermisosQuery'
import {
  navigationGroups,
  type NavigationCrear,
  type NavigationItem,
} from '@/shared/config/navigation.config'

export interface ProcessedNavItem {
  item: NavigationItem
  isModuleActive: boolean
  /** Solo si el usuario tiene permiso de crear */
  crear?: NavigationCrear
}

export interface ProcessedNavGroup {
  title: string
  items: ProcessedNavItem[]
}

interface UseSidebarNavigationParams {
  searchQuery: string
  getMostSpecificMatch: (items: { href: string }[]) => string | null
}

/** Sin tildes ni mayúsculas: "auditorias" encuentra "Auditorías" */
const normalizar = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

/**
 * Centraliza el filtrado (permisos y búsqueda) y el cálculo del módulo
 * activo para los grupos del menú lateral.
 */
export function useSidebarNavigation({
  searchQuery,
  getMostSpecificMatch,
}: UseSidebarNavigationParams): ProcessedNavGroup[] {
  const { puede, esAdmin } = usePermisosQuery()

  return useMemo(() => {
    const busqueda = normalizar(searchQuery)
    const rutaActiva = getMostSpecificMatch(
      navigationGroups.flatMap(g => g.items)
    )

    return navigationGroups
      .map(group => ({
        title: group.title,
        items: group.items
          .filter(
            ({ name, description, crear, adminOnly, requiredPermission: p }) =>
              (!adminOnly || esAdmin) &&
              (!p || puede(p.modulo, p.accion)) &&
              (!busqueda ||
                [name, description, crear?.name ?? ''].some(t =>
                  normalizar(t).includes(busqueda)
                ))
          )
          .map(item => ({
            item,
            isModuleActive: item.href === rutaActiva,
            crear:
              item.crear &&
              puede(
                item.crear.requiredPermission.modulo,
                item.crear.requiredPermission.accion
              )
                ? item.crear
                : undefined,
          })),
      }))
      .filter(group => group.items.length > 0)
  }, [searchQuery, getMostSpecificMatch, puede, esAdmin])
}
