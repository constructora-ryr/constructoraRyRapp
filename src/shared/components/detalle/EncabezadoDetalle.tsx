'use client'

/**
 * Encabezado de las páginas de detalle (cliente, vivienda, proyecto, abonos
 * de un cliente, Mi perfil). Misma pieza que CabeceraLista: panel rojo con el
 * monograma y corte diagonal para la identidad y las acciones y, al lado, el
 * estado de cuenta en renglones con su barra de avance.
 */

import type { ReactNode } from 'react'

import { motion } from 'framer-motion'
import type { LucideIcon } from 'lucide-react'
import { ArrowUpRight, ChevronRight } from 'lucide-react'

import Link from 'next/link'

import { MonogramaRyR } from '@/components/marca/MonogramaRyR'
import { cn } from '@/shared/utils/helpers'

export interface CifraDetalle {
  label: string
  valor: ReactNode
  /** Color del número: 'pendiente' (ámbar), 'ok' (verde) o neutro */
  tono?: 'pendiente' | 'ok'
  /** La cifra que importa: más grande */
  destacada?: boolean
}

export interface AvanceDetalle {
  /** 0–100 */
  porcentaje: number
  /** Texto a la derecha: "71% pagado" */
  texto: string
  /** Explicación (intereses, excedente…) */
  detalle?: ReactNode
}

interface EncabezadoDetalleProps {
  /** Páginas padre; la actual es el título */
  migas?: { label: string; href: string }[]
  /** PlacaDetalle o un avatar propio */
  avatar: ReactNode
  titulo: ReactNode
  /** InsigniaEstado de list-page con `enMarca` */
  insignia?: ReactNode
  /** Datos bajo el título: documento, vivienda, proyecto… (ChipDato) */
  datos?: ReactNode
  /** Botones con la variante de marca (enMarca) */
  acciones?: ReactNode
  cifras?: CifraDetalle[]
  avance?: AvanceDetalle
  /** Reemplaza los renglones de cifras (inventario del proyecto) */
  children?: ReactNode
}

const TONO: Record<NonNullable<CifraDetalle['tono']>, string> = {
  pendiente: 'text-amber-700 dark:text-amber-400',
  ok: 'text-emerald-700 dark:text-emerald-400',
}

export function EncabezadoDetalle({
  migas,
  avatar,
  titulo,
  insignia,
  datos,
  acciones,
  cifras,
  avance,
  children,
}: EncabezadoDetalleProps) {
  const conPanel = !!children || !!cifras?.length || !!avance
  const completo = !!avance && avance.porcentaje >= 100

  return (
    <header
      className={cn(
        'grid overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 dark:bg-slate-800/60 dark:shadow-none dark:ring-slate-700/60',
        conPanel && 'lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]'
      )}
    >
      <div className='relative'>
        <div
          aria-hidden
          className={cn(
            'absolute inset-0 overflow-hidden bg-gradient-to-br from-[#d42f2f] via-[#c62828] to-[#8e1620]',
            conPanel &&
              '[clip-path:polygon(0_0,100%_0,100%_calc(100%_-_2.5rem),0_calc(100%_-_0.625rem))] lg:[clip-path:polygon(0_0,calc(100%_-_1.125rem)_0,calc(100%_-_4.125rem)_100%,0_100%)]'
          )}
        >
          <MonogramaRyR
            className={cn(
              'absolute -right-6 -top-6 h-[150%] text-[#7d0f18]/35',
              conPanel && 'lg:right-0'
            )}
          />
        </div>
        {conPanel ? (
          <span
            aria-hidden
            className='absolute inset-0 bg-zinc-900 [clip-path:polygon(0_calc(100%_-_0.3125rem),100%_calc(100%_-_2.1875rem),100%_calc(100%_-_1.875rem),0_100%)] dark:bg-white lg:[clip-path:polygon(calc(100%_-_0.5625rem)_0,100%_0,calc(100%_-_3rem)_100%,calc(100%_-_3.5625rem)_100%)]'
          />
        ) : null}

        <div
          className={cn(
            'relative flex h-full flex-col gap-3.5 p-4 text-white sm:p-5',
            conPanel && 'pb-12 sm:pb-12 lg:pb-5 lg:pr-20'
          )}
        >
          {migas && migas.length > 0 ? (
            <nav
              aria-label='Ruta'
              className='-my-1 flex flex-wrap items-center gap-1 text-[13px]'
            >
              {migas.map((m, i) => (
                <span key={m.href} className='flex items-center gap-1'>
                  {i > 0 ? <ChevronRight className='h-3.5 w-3.5' /> : null}
                  <Link
                    href={m.href}
                    className='rounded py-1 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white'
                  >
                    {m.label}
                  </Link>
                </span>
              ))}
            </nav>
          ) : null}

          <div className='flex min-w-0 flex-col gap-4 sm:flex-row sm:items-start'>
            {avatar}
            <div className='min-w-0 flex-1'>
              <div className='flex flex-wrap items-center gap-x-3 gap-y-2'>
                <h1 className='min-w-0 break-words font-[family-name:var(--font-jakarta)] text-xl font-bold leading-tight tracking-tight sm:text-2xl'>
                  {titulo}
                </h1>
                {insignia}
              </div>
              {datos ? (
                <div className='-ml-2 mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1'>
                  {datos}
                </div>
              ) : null}
            </div>
          </div>

          {acciones ? (
            <div className='mt-auto flex flex-wrap items-center gap-2'>
              {acciones}
            </div>
          ) : null}
        </div>
      </div>

      {conPanel ? (
        <div className='flex min-w-0 flex-col justify-center gap-3 px-4 pb-4 pt-1 sm:px-5 lg:py-4 lg:pl-2'>
          {children}
          {cifras && cifras.length > 0 ? (
            <dl className='divide-y divide-slate-200 dark:divide-slate-700/60'>
              {cifras.map(c => (
                <div
                  key={c.label}
                  className='flex items-baseline justify-between gap-4 py-1.5 first:pt-0 last:pb-0'
                >
                  <dt className='text-sm text-slate-600 dark:text-slate-300'>
                    {c.label}
                  </dt>
                  <dd
                    className={cn(
                      'whitespace-nowrap text-right font-[family-name:var(--font-jakarta)] font-bold tabular-nums tracking-tight',
                      c.destacada ? 'text-xl' : 'text-sm',
                      c.tono ? TONO[c.tono] : 'text-slate-900 dark:text-white'
                    )}
                  >
                    {c.valor}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}
          {avance ? (
            <div>
              <div className='h-2 overflow-hidden rounded-[4px] bg-slate-200 dark:bg-slate-700'>
                <motion.div
                  className={cn(
                    'h-full origin-left rounded-[4px] bg-gradient-to-r',
                    completo
                      ? 'from-emerald-500 to-green-600'
                      : 'from-amber-400 to-orange-500'
                  )}
                  style={{
                    width: `${Math.min(Math.max(avance.porcentaje, 0), 100)}%`,
                  }}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                />
              </div>
              <div className='mt-1.5 flex flex-wrap items-baseline justify-between gap-x-3 text-sm text-slate-600 dark:text-slate-300'>
                <span
                  className={cn(
                    'font-bold tabular-nums',
                    completo ? TONO.ok : TONO.pendiente
                  )}
                >
                  {avance.texto}
                </span>
                {avance.detalle ? (
                  <span className='text-xs'>{avance.detalle}</span>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </header>
  )
}

/**
 * Placa de identidad del encabezado: negra para el código de una casa, blanca
 * para las iniciales de una persona o el ícono de un proyecto.
 */
export function PlacaDetalle({
  children,
  tipo = 'blanca',
}: {
  children: ReactNode
  tipo?: 'negra' | 'blanca'
}) {
  return (
    <span
      aria-hidden
      className={cn(
        'flex h-11 min-w-11 flex-shrink-0 items-center justify-center self-start rounded-lg px-2 font-[family-name:var(--font-jakarta)] text-lg font-bold tracking-tight [&>svg]:h-5 [&>svg]:w-5',
        tipo === 'negra' ? 'bg-zinc-900 text-white' : 'bg-white text-[#a81f22]'
      )}
    >
      {children}
    </span>
  )
}

/** Dato en línea bajo el título; con href u onClick es interactivo */
export function ChipDato({
  icon: Icon,
  children,
  href,
  onClick,
  title,
  destacado = false,
}: {
  icon?: LucideIcon
  children: ReactNode
  href?: string
  onClick?: () => void
  title?: string
  /** Para el código de la vivienda: en placa oscura */
  destacado?: boolean
}) {
  const clases = cn(
    'inline-flex min-h-8 max-w-full items-center gap-1.5 rounded-lg px-2 text-left text-sm text-white',
    destacado && 'ml-2 bg-zinc-900 font-bold',
    (href || onClick) &&
      cn(
        'underline-offset-4 transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white',
        destacado ? 'hover:bg-zinc-700' : 'hover:bg-white/15'
      )
  )
  const contenido = (
    <>
      {Icon ? <Icon className='h-4 w-4 shrink-0' /> : null}
      <span className='min-w-0 break-words'>{children}</span>
      {destacado && href ? (
        <ArrowUpRight aria-hidden className='h-3.5 w-3.5 shrink-0' />
      ) : null}
    </>
  )
  if (href)
    return (
      <Link href={href} className={clases} title={title}>
        {contenido}
      </Link>
    )
  if (onClick)
    return (
      <button type='button' onClick={onClick} className={clases} title={title}>
        {contenido}
      </button>
    )
  return (
    <span className={clases} title={title}>
      {contenido}
    </span>
  )
}
