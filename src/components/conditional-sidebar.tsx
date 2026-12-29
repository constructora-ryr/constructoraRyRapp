'use client'

import { usePathname } from 'next/navigation'

import { isPublicUIRoute } from '@/shared/config/public-routes'

import { Sidebar } from './sidebar/Sidebar'

export function ConditionalSidebar() {
  const pathname = usePathname()

  return isPublicUIRoute(pathname) ? null : <Sidebar />
}
