'use client'

import { PanelLeftClose, PanelLeftOpen, Search, X } from 'lucide-react'

import Image from 'next/image'
import Link from 'next/link'

import { cn } from '@/shared/utils/helpers'

interface SidebarHeaderProps {
  isExpanded: boolean
  /** En el cajón móvil el botón cierra en vez de contraer */
  enCajon?: boolean
  logoSrc: string
  logoCollapsedSrc: string
  onToggle: () => void
  searchQuery: string
  setSearchQuery: (query: string) => void
}

export const BOTON_ICONO =
  'flex shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c62828] dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white dark:focus-visible:ring-red-400'

export function SidebarHeader({
  isExpanded,
  enCajon,
  logoSrc,
  logoCollapsedSrc,
  onToggle,
  searchQuery,
  setSearchQuery,
}: SidebarHeaderProps) {
  const accion = enCajon
    ? 'Cerrar menú'
    : isExpanded
      ? 'Contraer menú'
      : 'Expandir menú'
  const Icono = enCajon ? X : isExpanded ? PanelLeftClose : PanelLeftOpen

  const boton = (
    <button
      type='button'
      onClick={onToggle}
      aria-label={accion}
      title={accion}
      className={cn(BOTON_ICONO, enCajon ? 'h-11 w-11' : 'h-9 w-9')}
    >
      <Icono className='h-[18px] w-[18px]' />
    </button>
  )

  if (!isExpanded) {
    return (
      <div className='flex flex-col items-center gap-2 pb-1 pt-3'>
        <Link href='/' aria-label='Ir al dashboard'>
          <Image
            src={logoCollapsedSrc}
            alt='RyR'
            width={44}
            height={44}
            className='h-11 w-11 object-contain'
          />
        </Link>
        {boton}
      </div>
    )
  }

  return (
    <div className='px-3 pb-1 pt-3'>
      <div className='flex items-center justify-between gap-2 pl-1'>
        <Link href='/' aria-label='Ir al dashboard'>
          <Image
            src={logoSrc}
            alt='Constructora RyR'
            width={172}
            height={39}
            className='h-auto w-[172px]'
            priority
          />
        </Link>
        {boton}
      </div>

      <div className='relative mt-3'>
        <Search className='pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500 dark:text-slate-400' />
        <input
          type='search'
          aria-label='Buscar en el menú'
          placeholder='Buscar en el menú'
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className='h-11 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-base text-slate-900 transition-colors placeholder:text-slate-500 focus:border-[#c62828] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#c62828]/20 dark:border-slate-700 dark:bg-slate-800/60 dark:text-white dark:placeholder:text-slate-400 dark:focus:border-red-400 dark:focus:bg-slate-800 lg:h-9 lg:text-sm'
        />
      </div>
    </div>
  )
}
