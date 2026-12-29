'use client'

import { LogOut } from 'lucide-react'

import { PantallaCarga } from '@/shared/components/carga'
import { usePapeleraCount } from '@/shared/documentos/hooks'
import { cn } from '@/shared/utils/helpers'

import { SidebarMovil } from './SidebarMovil'
import { SidebarPanel } from './SidebarPanel'
import { useSidebar } from './useSidebar'
import { useSidebarNavigation } from './useSidebarNavigation'
import { useSidebarViewModel } from './useSidebarViewModel'

/**
 * Menú lateral. En escritorio ocupa su propia columna (el contenido nunca
 * queda debajo); en celular y tablet es una barra superior con cajón.
 */
export function Sidebar() {
  const {
    isExpanded,
    toggleSidebar,
    cajonAbierto,
    setCajonAbierto,
    searchQuery,
    setSearchQuery,
    pathname,
    getMostSpecificMatch,
  } = useSidebar()
  const papeleraCount = usePapeleraCount()
  const vm = useSidebarViewModel()
  const navGroups = useSidebarNavigation({ searchQuery, getMostSpecificMatch })

  const panel = {
    logoSrc: vm.getLogoSrc(true),
    logoCollapsedSrc: vm.getLogoSrc(false),
    searchQuery,
    setSearchQuery,
    navGroups,
    pathname,
    papeleraCount: papeleraCount.total,
    usuario: {
      initials: vm.initials,
      displayName: vm.displayName,
      email: vm.user?.email,
      rol: vm.perfil?.rol,
      isLoggingOut: vm.isLoggingOut,
      onLogout: vm.logout,
    },
  }

  return (
    <>
      <SidebarMovil
        {...panel}
        abierto={cajonAbierto}
        setAbierto={setCajonAbierto}
      />

      <aside
        className={cn(
          'hidden shrink-0 overflow-hidden border-r border-slate-200 transition-[width] duration-200 ease-out motion-reduce:transition-none dark:border-slate-800 lg:block',
          isExpanded ? 'w-64' : 'w-[72px]'
        )}
      >
        <SidebarPanel
          {...panel}
          isExpanded={isExpanded}
          onToggle={() => {
            setSearchQuery('')
            toggleSidebar()
          }}
        />
      </aside>

      {/* Al cerrar sesión se tapa la app: ya no hay sesión detrás */}
      {vm.isLoggingOut ? (
        <div className='fixed inset-0 z-[100]'>
          <PantallaCarga
            icon={LogOut}
            label='Cerrando sesión'
            className='min-h-dvh'
          />
        </div>
      ) : null}
    </>
  )
}
