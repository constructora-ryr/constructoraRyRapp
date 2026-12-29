'use client'

import { memo } from 'react'

import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'

import Link from 'next/link'

import { MonogramaRyR } from '@/components/marca/MonogramaRyR'
import {
  CLIENTE_ESTADO_BADGE,
  CLIENTE_ESTADO_COLORS,
} from '@/shared/config/estados.colors'

import type { DashboardStatsData } from '../hooks/useDashboardStats'

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring' as const, stiffness: 100, damping: 20 },
  },
}

const ESTADOS = [
  { key: 'activos', badge: 'Activo' },
  { key: 'interesados', badge: 'Interesado' },
  { key: 'propietarios', badge: 'Propietario' },
  { key: 'inactivos', badge: 'Inactivo' },
  { key: 'renunciaron', badge: 'Renunció' },
] as const

interface ClientesCardProps {
  loading: boolean
  clientes: DashboardStatsData['clientes']
  canNavigate: boolean
}

/** Panel carbón (el negro del logo) con los clientes por estado */
function ClientesCardComponent({
  loading,
  clientes,
  canNavigate,
}: ClientesCardProps) {
  const segmentos = ESTADOS.map(({ key, badge }) => ({
    key,
    label: CLIENTE_ESTADO_COLORS[key].label,
    color: CLIENTE_ESTADO_COLORS[key].bg,
    icon: CLIENTE_ESTADO_BADGE[badge].icon,
    relleno: CLIENTE_ESTADO_BADGE[badge].iconFilled,
    count: clientes[key],
  }))

  return (
    <motion.section
      variants={itemVariants}
      aria-labelledby='clientes-title'
      className='relative isolate overflow-hidden rounded-2xl bg-zinc-900 p-5 text-white shadow-sm dark:bg-zinc-950 dark:ring-1 dark:ring-inset dark:ring-white/10 sm:p-8'
    >
      <MonogramaRyR className='absolute -right-6 -top-8 -z-10 h-[150%] text-white/[0.045]' />

      <div className='flex items-start justify-between gap-4'>
        <div>
          <h2
            id='clientes-title'
            className='font-[family-name:var(--font-jakarta)] text-xl font-bold tracking-tight'
          >
            Seguimiento comercial
          </h2>
          <p className='mt-1 text-sm text-zinc-300'>
            {loading
              ? 'Clientes por estado'
              : `${clientes.total.toLocaleString('es-CO')} clientes registrados`}
          </p>
        </div>
        {canNavigate && (
          <Link
            href='/clientes'
            className='flex items-center gap-1 text-sm font-semibold text-white underline-offset-4 hover:underline'
          >
            Clientes <ArrowRight className='h-4 w-4' />
          </Link>
        )}
      </div>

      {loading ? (
        <div className='mt-6 h-32 animate-pulse rounded-lg bg-white/10' />
      ) : (
        <>
          <ul className='mt-6 grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-5'>
            {segmentos.map(seg => (
              <li key={seg.key} className={seg.count === 0 ? 'opacity-60' : ''}>
                <p className='font-[family-name:var(--font-jakarta)] text-4xl font-bold tabular-nums leading-none tracking-tight'>
                  {seg.count}
                </p>
                <p className='mt-2.5 flex items-center gap-2 text-sm text-zinc-200'>
                  <span
                    aria-hidden
                    className={`flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-md text-zinc-950 ${seg.color}`}
                  >
                    <seg.icon
                      className={`h-3.5 w-3.5 ${seg.relleno ? 'fill-current' : ''}`}
                    />
                  </span>
                  {seg.label}
                </p>
              </li>
            ))}
          </ul>

          {clientes.total > 0 ? (
            <div
              aria-hidden
              className='mt-6 flex h-3 w-full gap-[2px] overflow-hidden rounded-[4px]'
            >
              {segmentos
                .filter(seg => seg.count > 0)
                .map(seg => (
                  <motion.div
                    key={seg.key}
                    className={`h-full ${seg.color}`}
                    style={{ flexBasis: 0, minWidth: 4 }}
                    initial={{ flexGrow: 0 }}
                    animate={{ flexGrow: seg.count }}
                    transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                  />
                ))}
            </div>
          ) : null}
        </>
      )}
    </motion.section>
  )
}

export const ClientesCard = memo(ClientesCardComponent)
