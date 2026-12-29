'use client'

import { memo, useState, type PointerEvent } from 'react'

import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Building2 } from 'lucide-react'

import Link from 'next/link'

import { VIVIENDA_ESTADO_COLORS } from '@/shared/config/estados.colors'

import type { DashboardStatsData } from '../hooks/useDashboardStats'

const ESTADO_LABELS: Record<string, { label: string; chip: string }> = {
  en_proceso: {
    label: 'En proceso',
    chip: 'text-emerald-700 bg-emerald-50 border-emerald-200 dark:text-emerald-400 dark:bg-emerald-400/10 dark:border-emerald-400/20',
  },
  en_construccion: {
    label: 'En construcción',
    chip: 'text-amber-700 bg-amber-50 border-amber-200 dark:text-amber-400 dark:bg-amber-400/10 dark:border-amber-400/20',
  },
  en_planificacion: {
    label: 'Planificación',
    chip: 'text-sky-700 bg-sky-50 border-sky-200 dark:text-sky-400 dark:bg-sky-400/10 dark:border-sky-400/20',
  },
  completado: {
    label: 'Completado',
    chip: 'text-slate-600 bg-slate-100 border-slate-200 dark:text-slate-300 dark:bg-slate-500/10 dark:border-slate-500/20',
  },
  pausado: {
    label: 'Pausado',
    chip: 'text-rose-700 bg-rose-50 border-rose-200 dark:text-rose-400 dark:bg-rose-400/10 dark:border-rose-400/20',
  },
}

/**
 * Orden de los estados en el plano, validado con dataviz/validate_palette.js:
 * violeta (Escriturada) y azul (Asignada) no pueden ir juntos (ΔE 1.3 en
 * deuteranopia). Con este orden y Saldada en dorado el peor par adyacente
 * da ΔE 25.
 */
const SEGMENTOS = [
  'entregadas',
  'propietario',
  'asignadas',
  'disponibles',
] as const

type SegmentoKey = (typeof SEGMENTOS)[number] | 'porCrear'

const POR_CREAR = {
  label: 'Por crear',
  bg: 'bg-slate-200 dark:bg-slate-600/70',
}

/** Con más viviendas, cada casita representa varias */
const MAX_CASITAS = 300

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring' as const, stiffness: 100, damping: 20 },
  },
}

interface ProyectosCardProps {
  loading: boolean
  proyectos: DashboardStatsData['proyectos']
  canNavigate: boolean
}

type Proyecto = DashboardStatsData['proyectos']['list'][number]

function ProyectosCardComponent({
  loading,
  proyectos,
  canNavigate,
}: ProyectosCardProps) {
  const lista = proyectos.list.slice(0, 6)

  return (
    <motion.section
      variants={itemVariants}
      aria-labelledby='proyectos-title'
      className='flex flex-1 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700/60 dark:bg-slate-800/60 dark:shadow-none sm:p-8'
    >
      <div className='mb-6 flex items-start justify-between gap-4'>
        <div>
          <h2
            id='proyectos-title'
            className='font-[family-name:var(--font-jakarta)] text-xl font-bold tracking-tight text-slate-900 dark:text-white'
          >
            Inventario por proyecto
          </h2>
          <p className='mt-1 text-sm text-slate-600 dark:text-slate-400'>
            {loading
              ? 'Viviendas por estado'
              : `${proyectos.activos} en ejecución · ${proyectos.completados} finalizado${proyectos.completados !== 1 ? 's' : ''}`}
          </p>
        </div>
        {canNavigate && (
          <Link
            href='/proyectos'
            className='flex items-center gap-1 text-sm font-semibold text-[#c62828] underline-offset-4 hover:underline dark:text-red-400'
          >
            Proyectos <ArrowRight className='h-4 w-4' />
          </Link>
        )}
      </div>

      {loading ? (
        <div className='grid gap-6 sm:grid-cols-[11rem_1fr] sm:gap-8'>
          <div className='h-28 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-700/60' />
          <div className='h-40 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-700/60' />
        </div>
      ) : lista.length === 0 ? (
        <div className='flex flex-col items-center justify-center py-8 text-slate-600 dark:text-slate-400'>
          <Building2 className='mb-3 h-8 w-8' />
          <p className='text-sm'>No hay proyectos registrados</p>
        </div>
      ) : (
        <div className='divide-y divide-slate-200 dark:divide-slate-700'>
          {lista.map(p => (
            <FilaProyecto key={p.id} proyecto={p} />
          ))}
        </div>
      )}
    </motion.section>
  )
}

/** Avance de ventas en grande y el plano: una casita por vivienda */
function FilaProyecto({ proyecto: p }: { proyecto: Proyecto }) {
  const [activo, setActivo] = useState<SegmentoKey | null>(null)
  const sinMovimiento = useReducedMotion()

  const estado = ESTADO_LABELS[p.estado] ?? {
    label: p.estado,
    chip: 'text-slate-600 bg-slate-100 border-slate-200 dark:text-slate-300 dark:bg-slate-700 dark:border-slate-600',
  }
  const total = Math.max(p.totalViviendas, 1)
  const pctVendido = Math.round((p.viviendasVendidas / total) * 100)
  const porCasita = Math.ceil(total / MAX_CASITAS)
  const estados: Array<{
    key: SegmentoKey
    label: string
    bg: string
    count: number
  }> = [
    ...SEGMENTOS.map(key => ({
      key,
      label: VIVIENDA_ESTADO_COLORS[key].label,
      bg: VIVIENDA_ESTADO_COLORS[key].bg,
      count: p[key],
    })),
    {
      key: 'porCrear' as const,
      ...POR_CREAR,
      count: Math.max(0, p.totalViviendas - p.viviendasCreadas),
    },
  ]
  const casitas = estados.flatMap(e =>
    Array.from({ length: Math.ceil(e.count / porCasita) }, () => e)
  )

  const alSenalar = (e: PointerEvent<HTMLDivElement>) => {
    const key = (e.target as HTMLElement).dataset.estado
    if (key) setActivo(key as SegmentoKey)
  }

  return (
    <div className='grid gap-6 py-8 first:pt-0 last:pb-0 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-8'>
      <div>
        <p className='font-[family-name:var(--font-jakarta)] text-6xl font-bold tabular-nums leading-none tracking-tighter text-[#c62828] dark:text-red-400'>
          {pctVendido}
          <span className='text-3xl'>%</span>
        </p>
        <p className='mt-2 text-sm text-slate-600 dark:text-slate-400'>
          <span className='font-semibold text-slate-900 dark:text-white'>
            {p.viviendasVendidas}
          </span>{' '}
          de {p.totalViviendas} vendidas
        </p>
        <p className='mt-4 font-semibold text-slate-900 dark:text-white'>
          {p.nombre}
        </p>
        <span
          className={`mt-1.5 inline-block rounded-md border px-2 py-0.5 text-xs font-medium ${estado.chip}`}
        >
          {estado.label}
        </span>
      </div>

      <div className='min-w-0'>
        <motion.div
          role='img'
          aria-label={`${p.nombre}: ${estados.map(e => `${e.count} ${e.label.toLowerCase()}`).join(', ')}`}
          className='flex flex-wrap'
          onPointerOver={alSenalar}
          onPointerLeave={() => setActivo(null)}
          initial={sinMovimiento ? false : { clipPath: 'inset(0 100% 0 0)' }}
          animate={{ clipPath: 'inset(0 0% 0 0)' }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
        >
          {casitas.map((c, i) => (
            // El margen va dentro: no hay huecos muertos al pasar el cursor
            <span
              key={i}
              data-estado={c.key}
              className='h-[21px] w-[21px] p-0.5 2xl:h-6 2xl:w-6'
            >
              <span
                className={`pointer-events-none block h-full w-full transition-opacity [clip-path:polygon(50%_0,100%_42%,100%_100%,0_100%,0_42%)] ${c.bg} ${
                  activo && activo !== c.key ? 'opacity-20' : ''
                }`}
              />
            </span>
          ))}
        </motion.div>

        <ul
          className='-mx-2 mt-4 flex flex-wrap gap-x-1 gap-y-1'
          onPointerLeave={() => setActivo(null)}
        >
          {estados.map(e => (
            <li
              key={e.key}
              onPointerEnter={() => setActivo(e.count > 0 ? e.key : null)}
              className={`flex items-center gap-2 rounded-md px-2 py-1 text-sm transition-colors ${
                activo === e.key ? 'bg-slate-100 dark:bg-slate-700' : ''
              }`}
            >
              <span
                aria-hidden
                className={`h-3.5 w-3.5 [clip-path:polygon(50%_0,100%_42%,100%_100%,0_100%,0_42%)] ${e.bg}`}
              />
              <span className='font-bold tabular-nums text-slate-900 dark:text-white'>
                {e.count}
              </span>
              <span className='text-slate-600 dark:text-slate-400'>
                {e.label}
              </span>
            </li>
          ))}
        </ul>
        {porCasita > 1 ? (
          <p className='mt-2 text-xs text-slate-600 dark:text-slate-400'>
            Cada casita representa hasta {porCasita} viviendas
          </p>
        ) : null}
      </div>
    </div>
  )
}

export const ProyectosCard = memo(ProyectosCardComponent)
