'use client'

import { Plus } from 'lucide-react'

import Link from 'next/link'

import { Tooltip } from '@/shared/components/ui/Tooltip'
import { PAPELERA_NAV_NAME } from '@/shared/config/navigation.config'
import { cn } from '@/shared/utils/helpers'

import type { ProcessedNavItem } from './useSidebarNavigation'

interface SidebarNavItemProps extends ProcessedNavItem {
  isExpanded: boolean
  pathname: string
  papeleraCount: number
  /** En el cajón móvil: cerrarlo al elegir */
  onNavegar?: () => void
}

const FOCO =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c62828] dark:focus-visible:ring-red-400'

/**
 * Fila de un módulo: el nombre lleva a su lista y el + a registrar uno nuevo.
 * El color queda solo para el módulo donde se está (placa roja con el corte
 * diagonal del logo).
 */
export function SidebarNavItem({
  item,
  isExpanded,
  isModuleActive,
  crear,
  pathname,
  papeleraCount,
  onNavegar,
}: SidebarNavItemProps) {
  const contador = item.name === PAPELERA_NAV_NAME ? papeleraCount : 0
  const contadorTexto = contador > 99 ? '99+' : String(contador)
  const creando = !!crear && pathname === crear.href

  const placa = (
    <span
      className={cn(
        'flex h-8 w-10 shrink-0 items-center justify-center transition-colors',
        isModuleActive
          ? 'rounded-l-lg bg-[#c62828] pr-1.5 text-white [clip-path:polygon(0_0,100%_0,calc(100%_-_0.625rem)_100%,0_100%)]'
          : 'text-slate-500 group-hover:text-slate-900 dark:text-slate-400 dark:group-hover:text-white'
      )}
    >
      <item.icon className='h-[18px] w-[18px]' strokeWidth={1.9} />
    </span>
  )

  if (!isExpanded) {
    return (
      <Tooltip
        side='right'
        sideOffset={10}
        delayDuration={80}
        content={contador > 0 ? `${item.name} (${contadorTexto})` : item.name}
      >
        <Link
          href={item.href}
          aria-label={item.name}
          aria-current={isModuleActive ? 'page' : undefined}
          className={cn(
            'group relative mx-auto flex h-10 w-12 items-center justify-center rounded-lg transition-colors',
            FOCO,
            isModuleActive
              ? 'bg-slate-100 dark:bg-slate-800'
              : 'hover:bg-slate-100 dark:hover:bg-slate-800'
          )}
        >
          {placa}
          {contador > 0 ? (
            <span
              aria-hidden
              className='absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-slate-400 ring-2 ring-white dark:ring-slate-900'
            />
          ) : null}
        </Link>
      </Tooltip>
    )
  }

  return (
    <div
      className={cn(
        'group flex h-11 items-center rounded-lg pr-1 transition-colors lg:h-10',
        isModuleActive
          ? 'bg-slate-100 dark:bg-slate-800'
          : 'hover:bg-slate-100 dark:hover:bg-slate-800'
      )}
    >
      <Link
        href={item.href}
        onClick={onNavegar}
        aria-current={isModuleActive ? 'page' : undefined}
        className={cn(
          'flex h-full min-w-0 flex-1 items-center gap-2 rounded-lg pl-1',
          FOCO
        )}
      >
        {placa}
        <span
          className={cn(
            'truncate text-sm',
            isModuleActive
              ? 'font-semibold text-slate-900 dark:text-white'
              : 'font-medium text-slate-700 group-hover:text-slate-900 dark:text-slate-300 dark:group-hover:text-white'
          )}
        >
          {item.name}
        </span>
        {contador > 0 ? (
          <span className='ml-auto mr-1.5 rounded-md bg-slate-200/80 px-1.5 py-0.5 text-xs font-semibold tabular-nums text-slate-700 dark:bg-slate-700 dark:text-slate-200'>
            {contadorTexto}
            <span className='sr-only'> documentos</span>
          </span>
        ) : null}
      </Link>

      {crear ? (
        <Tooltip side='right' content={crear.name}>
          <Link
            href={crear.href}
            onClick={onNavegar}
            aria-label={crear.name}
            aria-current={creando ? 'page' : undefined}
            className={cn(
              'flex h-10 w-10 shrink-0 items-center justify-center rounded-md transition-colors lg:h-8 lg:w-8',
              FOCO,
              creando
                ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                : 'text-slate-500 hover:bg-[#c62828] hover:text-white dark:text-slate-400 dark:hover:bg-[#c62828] dark:hover:text-white'
            )}
          >
            <Plus className='h-4 w-4' />
          </Link>
        </Tooltip>
      ) : null}
    </div>
  )
}
