'use client'

import { memo, type ElementType } from 'react'

import { motion } from 'framer-motion'
import { ArrowUpRight, Minus, TrendingDown, TrendingUp } from 'lucide-react'

import Link from 'next/link'

import { AnimatedCounter } from '@/shared/components/ui/AnimatedCounter'

import { Monto } from './Monto'

export interface KpiDelta {
  /** Texto ya formateado, p.ej. "+148% vs septiembre" */
  label: string
  direction: 'up' | 'down' | 'flat'
}

/** marca = dinero · carbon = inventario · exito/aviso = estado */
export type KpiTono = 'marca' | 'carbon' | 'exito' | 'aviso'

export interface KpiCardProps {
  label: string
  value: number
  sub?: string
  delta?: KpiDelta
  icon: ElementType
  tono: KpiTono
  format?: (value: number) => string
  /** Muestra el valor exacto en un tooltip (KPIs de dinero abreviados) */
  montoCompleto?: boolean
  /** Barra de avance 0-100 bajo la cifra (p.ej. % vendido) */
  progreso?: number
  /** Si se define, toda la celda es clicable */
  href?: string
  loading: boolean
}

const TONO: Record<KpiTono, string> = {
  marca: 'bg-[#c62828] text-white',
  carbon: 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900',
  exito: 'bg-emerald-600 text-white',
  aviso: 'bg-amber-400 text-amber-950',
}

const DELTA = {
  up: { icon: TrendingUp, clase: 'text-emerald-700 dark:text-emerald-400' },
  down: { icon: TrendingDown, clase: 'text-rose-700 dark:text-rose-400' },
  flat: { icon: Minus, clase: 'text-slate-600 dark:text-slate-300' },
}

/** Celda de la franja de indicadores (ver KpiStrip en DashboardView) */
function KpiCardComponent({
  label,
  value,
  sub,
  delta,
  icon: Icon,
  tono,
  format,
  montoCompleto,
  progreso,
  href,
  loading,
}: KpiCardProps) {
  const DeltaIcon = delta ? DELTA[delta.direction].icon : null
  const contador = (
    <AnimatedCounter
      value={value}
      format={format}
      className='font-[family-name:var(--font-jakarta)] text-3xl font-bold tabular-nums tracking-tight text-slate-900 dark:text-white sm:text-4xl'
    />
  )

  const content = (
    <>
      <div className='flex items-start justify-between gap-2'>
        <span
          className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg ${TONO[tono]}`}
        >
          <Icon className='h-5 w-5' />
        </span>
        {href ? (
          <ArrowUpRight className='h-5 w-5 text-slate-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#c62828] dark:group-hover:text-red-400' />
        ) : null}
      </div>

      <p className='mb-1 mt-4 text-sm font-medium text-slate-600 dark:text-slate-300'>
        {label}
      </p>

      <div className='mt-auto'>
        {loading ? (
          <div className='h-9 w-24 animate-pulse rounded-md bg-slate-200 dark:bg-slate-700 sm:h-10' />
        ) : montoCompleto ? (
          // Si la celda ya es un enlace, el tooltip abre al pasar el cursor
          <Monto value={value} focusable={!href}>
            {contador}
          </Monto>
        ) : (
          contador
        )}
      </div>

      <div className='mt-2 min-h-[2.5rem] text-xs text-slate-600 dark:text-slate-400'>
        {loading ? null : (
          <>
            {progreso !== undefined ? (
              <div className='mb-2 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700'>
                <motion.div
                  className='h-full origin-left bg-[#c62828] dark:bg-red-500'
                  initial={{ scaleX: 0 }}
                  animate={{
                    scaleX: Math.min(100, Math.max(0, progreso)) / 100,
                  }}
                  transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                />
              </div>
            ) : null}
            <div className='flex flex-wrap items-center gap-x-3 gap-y-1'>
              {delta && DeltaIcon ? (
                <span
                  className={`inline-flex items-center gap-1 font-semibold ${DELTA[delta.direction].clase}`}
                >
                  <DeltaIcon className='h-3.5 w-3.5' />
                  {delta.label}
                </span>
              ) : null}
              {sub ? <span>{sub}</span> : null}
            </div>
          </>
        )}
      </div>
    </>
  )

  const className =
    'group flex h-full flex-col bg-white p-4 dark:bg-slate-800 sm:p-6'

  if (href) {
    return (
      <Link
        href={href}
        className={`${className} transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#c62828] dark:hover:bg-slate-700/60`}
      >
        {content}
      </Link>
    )
  }

  return <div className={className}>{content}</div>
}

export const KpiCard = memo(KpiCardComponent)
