'use client'

import { memo, type ReactNode } from 'react'

import { motion } from 'framer-motion'
import {
  ChevronRight,
  CircleCheck,
  FileX,
  Hourglass,
  UserRound,
} from 'lucide-react'

import Link from 'next/link'

import { construirURLCliente } from '@/lib/utils/slug.utils'
import { PlacaCasa } from '@/shared/components/list-page'
import { conPestana } from '@/shared/hooks/usePestanaUrl'
import { formatCurrency } from '@/shared/utils/format'

import type {
  AlertaDevolucionItem,
  DashboardStatsData,
} from '../hooks/useDashboardStats'
import { resumirDevoluciones } from '../utils/devoluciones'

import { Monto } from './Monto'

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring' as const, stiffness: 100, damping: 20 },
  },
}

const ORIGEN_LABEL = {
  pago_excedente: 'Pagó de más',
  excedente_fuentes: 'Las fuentes superan el valor',
} as const

const plural = (n: number, s: string, p = `${s}s`) => (n === 1 ? s : p)

interface FilaDevolucionProps {
  /** Casa ("B22") o ícono */
  placa: ReactNode
  titulo: string
  motivo: string
  monto: number
  href?: string
}

/** Caso por devolver: el motivo va en su columna y, si no cabe, bajo el nombre */
function FilaDevolucion({
  placa,
  titulo,
  motivo,
  monto,
  href,
}: FilaDevolucionProps) {
  const body = (
    <>
      <PlacaCasa className='w-11'>{placa}</PlacaCasa>
      <span className='min-w-0 flex-1 xl:grid xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] xl:items-center xl:gap-6'>
        <span className='block break-words text-sm font-semibold text-slate-900 dark:text-white'>
          {titulo}
        </span>
        <span className='mt-0.5 block text-[13px] text-slate-600 dark:text-slate-300 xl:mt-0'>
          {motivo}
        </span>
      </span>
      {monto > 0 ? (
        <span className='shrink-0 text-right text-sm font-bold text-slate-900 dark:text-white xl:w-20'>
          <Monto value={monto} focusable={!href} />
        </span>
      ) : null}
      {href ? (
        <ChevronRight className='h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-600 dark:text-slate-500 dark:group-hover:text-slate-300' />
      ) : null}
    </>
  )

  const cls = 'group flex items-center gap-3 rounded-xl px-2 py-3.5'
  return href ? (
    <Link
      href={href}
      className={`${cls} transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-slate-400 dark:hover:bg-slate-700/40`}
    >
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  )
}

export interface DevolucionesPermisos {
  clientes: boolean
  renuncias: boolean
}

interface DevolucionesPanelProps {
  alertas: DashboardStatsData['alertas']
  permisos: DevolucionesPermisos
}

interface GrupoDevolucionesProps {
  titulo: string
  ayuda?: string
  icono: ReactNode
  monto: number
  children: ReactNode
}

function GrupoDevoluciones({
  titulo,
  ayuda,
  icono,
  monto,
  children,
}: GrupoDevolucionesProps) {
  return (
    <div className='mt-5'>
      <div className='flex items-start justify-between gap-3 border-b border-slate-200 pb-2.5 dark:border-slate-700'>
        <div className='min-w-0'>
          <h3 className='flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white'>
            {icono}
            {titulo}
          </h3>
          {ayuda ? (
            <p className='mt-0.5 text-[13px] text-slate-600 dark:text-slate-400'>
              {ayuda}
            </p>
          ) : null}
        </div>
        {monto > 0 ? (
          <Monto
            value={monto}
            className='shrink-0 text-sm font-bold text-slate-900 dark:text-white'
          />
        ) : null}
      </div>
      <ul className='-mx-2 divide-y divide-slate-100 dark:divide-slate-700/50'>
        {children}
      </ul>
    </div>
  )
}

/** Detalle de lo que se debe devolver, separado por si ya se puede pagar */
function DevolucionesPanelComponent({
  alertas,
  permisos,
}: DevolucionesPanelProps) {
  const { listas, enEspera, ocultos } = resumirDevoluciones(alertas)
  const renuncias = alertas.renunciasPendientes

  if (listas.total + enEspera.total === 0) return null

  const fila = (d: AlertaDevolucionItem) => (
    <li key={d.refId}>
      <FilaDevolucion
        placa={
          d.vivienda?.replace(/\s+/g, '') || (
            <UserRound className='h-4 w-4' aria-hidden />
          )
        }
        titulo={d.cliente ?? 'Cliente'}
        motivo={
          (d.porRecibir ?? 0) >= 1
            ? `Faltan ${formatCurrency(d.porRecibir ?? 0)} por recibir`
            : ORIGEN_LABEL[d.origen]
        }
        monto={d.monto}
        // La ficha abre en Negociación, donde se registra la devolución
        href={
          permisos.clientes
            ? conPestana(
                construirURLCliente({
                  id: d.clienteId,
                  nombre_completo: d.cliente ?? undefined,
                }),
                'negociacion'
              )
            : undefined
        }
      />
    </li>
  )

  return (
    <motion.section
      // Aparece después de cargar, cuando la cascada del padre ya terminó
      variants={itemVariants}
      initial='hidden'
      animate='visible'
      aria-labelledby='devoluciones-title'
      className='flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700/60 dark:bg-slate-800/60 dark:shadow-none sm:p-8'
    >
      <h2
        id='devoluciones-title'
        className='font-[family-name:var(--font-jakarta)] text-xl font-bold tracking-tight text-slate-900 dark:text-white'
      >
        Devoluciones a clientes
      </h2>

      {listas.total > 0 ? (
        <GrupoDevoluciones
          titulo='Listas para pagar'
          icono={
            <CircleCheck
              className='h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400'
              aria-hidden
            />
          }
          monto={listas.monto}
        >
          {listas.items.map(fila)}
          {renuncias.total > 0 ? (
            <li>
              <FilaDevolucion
                placa={<FileX className='h-4 w-4' aria-hidden />}
                titulo={`${renuncias.total} ${plural(renuncias.total, 'renuncia')} por devolver`}
                motivo='Devolución de abonos tras la renuncia'
                monto={renuncias.monto}
                href={permisos.renuncias ? '/renuncias' : undefined}
              />
            </li>
          ) : null}
        </GrupoDevoluciones>
      ) : null}

      {enEspera.total > 0 ? (
        <GrupoDevoluciones
          titulo='Esperando dinero'
          ayuda='Se podrán pagar cuando llegue todo lo de sus fuentes de pago.'
          icono={
            <Hourglass
              className='h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400'
              aria-hidden
            />
          }
          monto={enEspera.monto}
        >
          {enEspera.items.map(fila)}
        </GrupoDevoluciones>
      ) : null}

      {ocultos > 0 ? (
        <p className='mt-3 text-[13px] text-slate-600 dark:text-slate-400'>
          y {ocultos} {plural(ocultos, 'caso')} más
        </p>
      ) : null}
    </motion.section>
  )
}

export const DevolucionesPanel = memo(DevolucionesPanelComponent)
