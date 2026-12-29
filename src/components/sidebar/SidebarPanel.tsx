'use client'

import { MonogramaRyR } from '@/components/marca/MonogramaRyR'
import { cn } from '@/shared/utils/helpers'

import { SidebarFooter, type SidebarFooterProps } from './SidebarFooter'
import { SidebarHeader } from './SidebarHeader'
import { SidebarNavItem } from './SidebarNavItem'
import type { ProcessedNavGroup } from './useSidebarNavigation'

export interface SidebarPanelProps {
  isExpanded: boolean
  enCajon?: boolean
  onToggle: () => void
  logoSrc: string
  logoCollapsedSrc: string
  searchQuery: string
  setSearchQuery: (query: string) => void
  navGroups: ProcessedNavGroup[]
  pathname: string
  papeleraCount: number
  usuario: Omit<SidebarFooterProps, 'isExpanded'>
}

/** Contenido del menú: el mismo en la barra de escritorio y en el cajón */
export function SidebarPanel({
  isExpanded,
  enCajon,
  onToggle,
  logoSrc,
  logoCollapsedSrc,
  searchQuery,
  setSearchQuery,
  navGroups,
  pathname,
  papeleraCount,
  usuario,
}: SidebarPanelProps) {
  return (
    <div className='relative flex h-full flex-col overflow-hidden bg-white dark:bg-slate-900'>
      {/* Monograma del logo de fondo: ocupa el espacio libre bajo el menú */}
      <MonogramaRyR
        className={cn(
          'pointer-events-none absolute bottom-16 text-slate-100 dark:text-slate-800/50',
          isExpanded ? '-right-14 h-60' : 'hidden'
        )}
      />

      <div className='relative flex min-h-0 flex-1 flex-col'>
        <SidebarHeader
          isExpanded={isExpanded}
          enCajon={enCajon}
          logoSrc={logoSrc}
          logoCollapsedSrc={logoCollapsedSrc}
          onToggle={onToggle}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
        />

        <nav
          aria-label='Módulos'
          className={cn(
            'flex-1 overflow-y-auto overflow-x-hidden px-3 py-2',
            isExpanded
              ? 'custom-scrollbar'
              : '[scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
          )}
        >
          {navGroups.map(({ title, items }, i) => (
            <div key={title || 'inicio'} className={i > 0 ? 'mt-3' : undefined}>
              {title && isExpanded ? (
                <h2 className='mb-1 px-3 text-xs font-medium text-slate-500 dark:text-slate-400'>
                  {title}
                </h2>
              ) : null}
              {title && !isExpanded && i > 0 ? (
                <div className='mx-auto mb-2.5 h-px w-8 bg-slate-200 dark:bg-slate-700' />
              ) : null}
              <div className='space-y-0.5'>
                {items.map(entrada => (
                  <SidebarNavItem
                    key={entrada.item.href}
                    {...entrada}
                    isExpanded={isExpanded}
                    pathname={pathname}
                    papeleraCount={papeleraCount}
                    onNavegar={enCajon ? onToggle : undefined}
                  />
                ))}
              </div>
            </div>
          ))}
          {navGroups.length === 0 ? (
            <p className='px-3 py-2 text-sm text-slate-600 dark:text-slate-400'>
              Ningún módulo coincide con «{searchQuery.trim()}».
            </p>
          ) : null}
        </nav>

        <SidebarFooter isExpanded={isExpanded} {...usuario} />
      </div>
    </div>
  )
}
