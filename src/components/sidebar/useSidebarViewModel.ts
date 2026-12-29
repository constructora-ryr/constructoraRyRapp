'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'

import { useTheme } from 'next-themes'

import { useAuth } from '@/contexts/auth-context'
import { useLogout } from '@/hooks/auth'

/**
 * ViewModel del Sidebar
 * Centraliza toda la lógica de negocio no-navegacional:
 * - Información de usuario (iniciales, nombre)
 * - Logo según tema y estado expandido
 * - Logout
 */
export function useSidebarViewModel() {
  const { user, perfil } = useAuth()
  const { logout, isLoggingOut } = useLogout()
  const { theme, systemTheme } = useTheme()

  // ── Hydration ─────────────────────────────────────────────────────
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    setMounted(true)
  }, [])

  // ── Usuario ───────────────────────────────────────────────────────
  const initials = useMemo(() => {
    if (perfil?.nombres && perfil?.apellidos) {
      return `${perfil.nombres.charAt(0)}${perfil.apellidos.charAt(0)}`.toUpperCase()
    }
    if (perfil?.nombres) return perfil.nombres.charAt(0).toUpperCase()
    if (user?.email) return user.email.charAt(0).toUpperCase()
    return 'U'
  }, [perfil?.nombres, perfil?.apellidos, user?.email])

  const displayName = useMemo(() => {
    if (perfil?.nombres && perfil?.apellidos)
      return `${perfil.nombres} ${perfil.apellidos}`
    if (perfil?.nombres) return perfil.nombres
    if (user?.email) return user.email.split('@')[0].replace(/[._-]/g, ' ')
    return 'Usuario'
  }, [perfil?.nombres, perfil?.apellidos, user?.email])

  // ── Logo ──────────────────────────────────────────────────────────
  const getLogoSrc = useCallback(
    (expanded: boolean): string => {
      if (!mounted) return expanded ? '/images/logo1.png' : '/images/logo2.png'
      const currentTheme = theme === 'system' ? systemTheme : theme
      if (expanded) {
        return currentTheme === 'dark'
          ? '/images/logo1-dark.png'
          : '/images/logo1.png'
      }
      return currentTheme === 'dark'
        ? '/images/logo2-dark.png'
        : '/images/logo2.png'
    },
    [mounted, theme, systemTheme]
  )

  return {
    user,
    perfil,
    initials,
    displayName,
    getLogoSrc,
    logout,
    isLoggingOut,
  }
}
