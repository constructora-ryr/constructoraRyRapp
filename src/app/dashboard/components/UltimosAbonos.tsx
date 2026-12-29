'use client'

import { memo, useMemo } from 'react'

import { motion } from 'framer-motion'
import { ArrowRight, Wallet } from 'lucide-react'

import Link from 'next/link'

import { getShortId } from '@/lib/utils/slug.utils'
import { PlacaCasa } from '@/shared/components/list-page'

import type { UltimoAbono } from '../hooks/useDashboardStats'
import {
  diaColombia,
  diasEntre,
  formatDiaRelativo,
  formatFechaCorta,
  formatHora,
} from '../utils/dashboard-format'

import { Monto } from './Monto'

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring' as const, stiffness: 100, damping: 20 },
  },
}

/** Desde cuántos días de diferencia se resalta un registro tardío */
const UMBRAL_REGISTRO_TARDIO = 7

interface UltimosAbonosProps {
  loading: boolean
  abonos: UltimoAbono[]
  canNavigate: boolean
}

/** Agrupa por día de registro, conservando el orden en que llegan */
function agruparPorDia(abonos: UltimoAbono[]) {
  const grupos: { dia: string; abonos: UltimoAbono[] }[] = []
  for (const abono of abonos) {
    const dia = diaColombia(abono.fechaRegistro)
    const ultimo = grupos.at(-1)
    if (ultimo?.dia === dia) ultimo.abonos.push(abono)
    else grupos.push({ dia, abonos: [abono] })
  }
  return grupos
}

function FilaAbono({
  abono: a,
  canNavigate,
}: {
  abono: UltimoAbono
  canNavigate: boolean
}) {
  const dias = diasEntre(a.fechaPago, a.fechaRegistro)
  const casa = `${a.manzana ?? ''}${a.casa ?? ''}`
  const registro = [a.recibo, a.registradoPor, formatHora(a.fechaRegistro)]
    .filter(Boolean)
    .join(' · ')

  const body = (
    <>
      <PlacaCasa className='w-11'>
        {casa || <Wallet className='h-4 w-4' aria-hidden />}
      </PlacaCasa>

      <div className='min-w-0 flex-1'>
        <div className='flex items-baseline justify-between gap-4'>
          <span className='min-w-0 break-words text-sm font-semibold text-slate-900 dark:text-white'>
            {a.cliente ?? 'Cliente'}
          </span>
          <span className='shrink-0 text-sm font-bold text-slate-900 dark:text-white'>
            <Monto value={a.monto} focusable={!canNavigate} />
          </span>
        </div>

        {a.fuente ? (
          <p className='mt-0.5 text-[13px] text-slate-600 dark:text-slate-300'>
            {a.fuente}
          </p>
        ) : null}

        <p className='mt-2 text-[13px] text-slate-600 dark:text-slate-300'>
          <span className='whitespace-nowrap'>
            Pagó el {formatFechaCorta(a.fechaPago)}
          </span>
          {dias >= UMBRAL_REGISTRO_TARDIO ? (
            <span
              title={`Se registró ${dias} días después del pago`}
              className='whitespace-nowrap font-medium text-amber-800 dark:text-amber-300'
            >
              {' · '}
              {dias} días antes
            </span>
          ) : null}
        </p>
        <p className='mt-0.5 text-xs text-slate-500 dark:text-slate-400'>
          {registro}
        </p>
      </div>
    </>
  )

  const cls = 'group flex items-start gap-3 rounded-xl px-2 py-4'
  return canNavigate ? (
    <Link
      href={`/abonos/${getShortId(a.clienteId)}`}
      className={`${cls} transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-slate-400 dark:hover:bg-slate-700/40`}
    >
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  )
}

function UltimosAbonosComponent({
  loading,
  abonos,
  canNavigate,
}: UltimosAbonosProps) {
  const grupos = useMemo(() => agruparPorDia(abonos), [abonos])

  return (
    <motion.section
      variants={itemVariants}
      aria-labelledby='ultimos-abonos-title'
      className='flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700/60 dark:bg-slate-800/60 dark:shadow-none sm:px-6 sm:py-8'
    >
      <div className='mb-5 flex items-start justify-between gap-3'>
        <div>
          <h2
            id='ultimos-abonos-title'
            className='font-[family-name:var(--font-jakarta)] text-xl font-bold tracking-tight text-slate-900 dark:text-white'
          >
            Últimos abonos
          </h2>
          <p className='mt-1 text-sm text-slate-500 dark:text-slate-400'>
            Según el día en que se registraron
          </p>
        </div>
        {canNavigate && (
          <Link
            href='/abonos'
            className='flex items-center gap-1 text-sm font-semibold text-[#c62828] underline-offset-4 hover:underline dark:text-red-400'
          >
            Abonos <ArrowRight className='h-4 w-4' />
          </Link>
        )}
      </div>

      {loading ? (
        <div className='space-y-3'>
          {[1, 2, 3, 4].map(i => (
            <div
              key={i}
              className='h-24 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-700/50'
            />
          ))}
        </div>
      ) : abonos.length === 0 ? (
        <div className='flex flex-1 flex-col items-center justify-center py-10 text-center'>
          <span className='mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-500 dark:bg-red-500/10 dark:text-red-400'>
            <Wallet className='h-6 w-6' />
          </span>
          <p className='text-sm font-medium text-slate-700 dark:text-slate-200'>
            Aún no hay abonos registrados
          </p>
        </div>
      ) : (
        // En escritorio la tarjeta toma la altura de la columna vecina y la
        // lista hace scroll interno; en móvil se muestra completa
        <div className='custom-scrollbar -mx-2 min-h-0 flex-1 space-y-4 overflow-y-auto pr-1'>
          {grupos.map(({ dia, abonos: delDia }) => (
            <section key={dia} aria-label={formatDiaRelativo(dia)}>
              <h3 className='sticky top-0 z-[1] bg-white px-2 py-1.5 text-[13px] font-semibold text-slate-900 first-letter:uppercase dark:bg-[#182234] dark:text-white'>
                {formatDiaRelativo(dia)}
              </h3>
              <ul className='divide-y divide-slate-100 border-t border-slate-200 dark:divide-slate-700/50 dark:border-slate-700'>
                {delDia.map(a => (
                  <li key={a.id}>
                    <FilaAbono abono={a} canNavigate={canNavigate} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </motion.section>
  )
}

export const UltimosAbonos = memo(UltimosAbonosComponent)
