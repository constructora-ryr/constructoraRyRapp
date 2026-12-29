'use client'

import { useAuth } from '@/hooks/auth/useAuthQuery'
import { usePermisosQuery } from '@/modules/usuarios/hooks/usePermisosQuery'

import type { HeroAction } from './dashboard/components/DashboardHero'
import { DashboardView } from './dashboard/components/DashboardView'
import {
  EMPTY_DASHBOARD_STATS,
  useDashboardStats,
} from './dashboard/hooks/useDashboardStats'

interface DashboardContentProps {
  canView: boolean
  canCreate: boolean
  canEdit: boolean
  canDelete: boolean
  isAdmin: boolean
}

export default function DashboardContent(_props: DashboardContentProps) {
  const {
    data: stats,
    isLoading: statsLoading,
    isError: statsError,
    refetch: refetchStats,
  } = useDashboardStats()
  const { puede, isLoading: permLoading } = usePermisosQuery()
  const { perfil } = useAuth()

  const nombre = perfil?.nombres?.split(' ')[0] || 'Usuario'
  const rol = perfil?.rol || ''

  const permisos = {
    proyectos: puede('proyectos', 'ver'),
    viviendas: puede('viviendas', 'ver'),
    clientes: puede('clientes', 'ver'),
    abonos: puede('abonos', 'ver'),
    negociaciones: puede('negociaciones', 'ver'),
    renuncias: puede('renuncias', 'ver'),
  }

  const heroActions: HeroAction[] = permLoading
    ? []
    : [
        ...(puede('abonos', 'crear')
          ? [
              {
                label: 'Registrar abono',
                href: '/abonos/registrar',
                primary: true,
              },
            ]
          : []),
        ...(puede('clientes', 'crear')
          ? [{ label: 'Nuevo cliente', href: '/clientes/nuevo' }]
          : []),
      ]

  return (
    <DashboardView
      stats={stats ?? EMPTY_DASHBOARD_STATS}
      loading={statsLoading || permLoading}
      error={statsError}
      onReintentar={() => refetchStats()}
      permisos={permisos}
      nombre={nombre}
      rol={rol}
      actions={heroActions}
    />
  )
}
