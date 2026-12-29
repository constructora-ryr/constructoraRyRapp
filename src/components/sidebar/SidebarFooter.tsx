'use client'

import { ChevronsUpDown, LogOut, Moon, Sun, UserRound } from 'lucide-react'

import Link from 'next/link'

import { useTemaCuenta } from '@/modules/perfil/hooks/useTemaCuenta'
import { ROL_VISUAL } from '@/modules/usuarios/config/usuarios-visual'
import type { Rol } from '@/modules/usuarios/types'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu'
import { AvatarUsuario } from '@/shared/components/usuario/AvatarUsuario'

export interface SidebarFooterProps {
  isExpanded: boolean
  initials: string
  displayName: string
  email?: string | null
  rol: string | null | undefined
  isLoggingOut: boolean
  onLogout: () => void
}

/**
 * Pie del sidebar: tarjeta del usuario que abre un menú con perfil, tema y
 * cierre de sesión. El avatar usa el color del rol (el mismo de Usuarios).
 */
export function SidebarFooter({
  isExpanded,
  initials,
  displayName,
  email,
  rol,
  isLoggingOut,
  onLogout,
}: SidebarFooterProps) {
  // El tema se guarda en la cuenta (Mi perfil → Preferencias)
  const { oscuro, cambiarTema } = useTemaCuenta()
  const rv = rol ? ROL_VISUAL[rol as Rol] : undefined
  const RolIcono = rv?.icon

  const avatar = (
    <AvatarUsuario
      nombre={displayName}
      rol={rol}
      iniciales={initials}
      tamano='md'
    />
  )

  return (
    <div className='border-t border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900'>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type='button'
            aria-label='Menú de usuario'
            className={`group flex w-full items-center rounded-lg transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c62828] data-[state=open]:bg-slate-100 dark:hover:bg-slate-800 dark:focus-visible:ring-red-400 dark:data-[state=open]:bg-slate-800 ${
              isExpanded ? 'gap-2.5 p-2 text-left' : 'justify-center p-1.5'
            }`}
          >
            {avatar}
            {isExpanded && (
              <>
                <span className='min-w-0 flex-1'>
                  <span className='block truncate text-sm font-semibold text-slate-900 dark:text-white'>
                    {displayName}
                  </span>
                  {rv && RolIcono ? (
                    <span className='inline-flex items-center gap-1 text-xs text-slate-600 dark:text-slate-400'>
                      <RolIcono className={`h-3.5 w-3.5 ${rv.text}`} />
                      {rv.label}
                    </span>
                  ) : (
                    <span className='text-xs text-slate-600 dark:text-slate-400'>
                      Sin rol
                    </span>
                  )}
                </span>
                <ChevronsUpDown className='h-4 w-4 flex-shrink-0 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300' />
              </>
            )}
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          side={isExpanded ? 'top' : 'right'}
          align={isExpanded ? 'start' : 'end'}
          sideOffset={8}
          className='w-60 rounded-xl p-1.5'
        >
          <DropdownMenuLabel className='flex items-center gap-2.5 px-2 py-2 font-normal'>
            <AvatarUsuario
              nombre={displayName}
              rol={rol}
              iniciales={initials}
              tamano='md'
            />
            <span className='min-w-0'>
              <span className='block truncate text-sm font-semibold text-slate-900 dark:text-white'>
                {displayName}
              </span>
              {email && (
                <span className='block truncate text-xs text-slate-500 dark:text-slate-400'>
                  {email}
                </span>
              )}
            </span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href='/perfil' className='cursor-pointer'>
              <UserRound className='mr-2 h-4 w-4' />
              Mi perfil
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={e => {
              // Mantener el menú abierto para ver el cambio
              e.preventDefault()
              cambiarTema(oscuro ? 'light' : 'dark')
            }}
          >
            {oscuro ? (
              <Sun className='mr-2 h-4 w-4' />
            ) : (
              <Moon className='mr-2 h-4 w-4' />
            )}
            {oscuro ? 'Modo claro' : 'Modo oscuro'}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            disabled={isLoggingOut}
            onSelect={onLogout}
            className='text-red-600 focus:text-red-700 dark:text-red-400'
          >
            <LogOut
              className={`mr-2 h-4 w-4 ${isLoggingOut ? 'animate-pulse' : ''}`}
            />
            {isLoggingOut ? 'Cerrando sesión…' : 'Cerrar sesión'}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
