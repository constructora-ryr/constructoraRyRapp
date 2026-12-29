'use client'

import type { ReactNode } from 'react'

import { motion } from 'framer-motion'
import { Plus } from 'lucide-react'

import Link from 'next/link'

import { MonogramaRyR } from '@/components/marca/MonogramaRyR'

export interface HeroAction {
  label: string
  href: string
  primary?: boolean
}

interface DashboardHeroProps {
  saludo: string
  nombre: string
  rol: string
  fechaHoy: string
  actions: HeroAction[]
  /** Gráfico de recaudo; sin él, el panel rojo toma todo el ancho */
  children?: ReactNode
}

const itemVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring' as const, stiffness: 120, damping: 20 },
  },
}

/**
 * Cabecera del dashboard con la misma identidad del login: panel rojo con el
 * monograma, corte diagonal y barra paralela. A la izquierda el saludo y las
 * acciones; a la derecha el recaudo. En celular el corte va abajo.
 */
export function DashboardHero({
  saludo,
  nombre,
  rol,
  fechaHoy,
  actions,
  children,
}: DashboardHeroProps) {
  const conPanel = Boolean(children)

  return (
    <motion.section
      variants={itemVariants}
      className={`grid overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-200 dark:bg-slate-800/60 dark:shadow-none dark:ring-slate-700/60 ${
        conPanel ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)]' : ''
      }`}
    >
      <div className='relative'>
        <div
          aria-hidden
          className={`absolute inset-0 overflow-hidden bg-gradient-to-br from-[#d42f2f] via-[#c62828] to-[#8e1620] ${
            conPanel
              ? '[clip-path:polygon(0_0,100%_0,100%_calc(100%_-_2.5rem),0_calc(100%_-_0.625rem))] lg:[clip-path:polygon(0_0,calc(100%_-_1.125rem)_0,calc(100%_-_6.125rem)_100%,0_100%)]'
              : ''
          }`}
        >
          <MonogramaRyR className='absolute -right-8 -top-6 h-[125%] text-[#7d0f18]/35 lg:right-[4%]' />
        </div>
        {conPanel ? (
          <span
            aria-hidden
            className='absolute inset-0 bg-zinc-900 [clip-path:polygon(0_calc(100%_-_0.3125rem),100%_calc(100%_-_2.1875rem),100%_calc(100%_-_1.875rem),0_100%)] dark:bg-white lg:[clip-path:polygon(calc(100%_-_0.5625rem)_0,100%_0,calc(100%_-_5rem)_100%,calc(100%_-_5.5625rem)_100%)]'
          />
        ) : null}

        <div
          className={`relative flex h-full flex-col justify-between gap-8 p-6 text-white sm:p-8 ${
            conPanel ? 'pb-16 sm:pb-16 lg:pb-8 lg:pr-28' : ''
          }`}
        >
          <div>
            <p className='text-sm font-medium first-letter:uppercase'>
              {fechaHoy}
            </p>
            <h1 className='mt-2 font-[family-name:var(--font-jakarta)] text-3xl font-bold leading-tight tracking-tight 2xl:text-4xl'>
              {saludo}, {nombre}
            </h1>
            {rol ? (
              <span className='mt-3 inline-flex rounded-md bg-black/20 px-2.5 py-1 text-xs font-semibold'>
                {rol}
              </span>
            ) : null}
          </div>

          {actions.length > 0 ? (
            <div className='flex flex-wrap gap-2'>
              {actions.map(action => (
                <Link
                  key={action.href}
                  href={action.href}
                  className={`inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-lg px-4 text-sm font-semibold transition-[background-color,transform] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white active:scale-[0.98] ${
                    action.primary
                      ? 'bg-white text-[#a81f22] hover:bg-red-50'
                      : 'bg-black/20 text-white hover:bg-black/30'
                  }`}
                >
                  <Plus className='h-4 w-4' />
                  {action.label}
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      {children}
    </motion.section>
  )
}
