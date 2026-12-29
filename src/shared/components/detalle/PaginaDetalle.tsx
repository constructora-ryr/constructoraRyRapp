'use client'

/**
 * Marco de las páginas de detalle (mismo fondo y ancho que las listas) y sus
 * estados: cargando, no encontrado y error.
 */

import type { ReactNode } from 'react'

import { ArrowLeft, RefreshCw } from 'lucide-react'

import Link from 'next/link'

import { MonogramaRyR } from '@/components/marca/MonogramaRyR'
import { Hueso, ZonaEsqueleto } from '@/shared/components/carga'
import { BotonPrincipal } from '@/shared/components/list-page'

import { SUPERFICIE } from './TarjetaDetalle'

export function PaginaDetalle({ children }: { children: ReactNode }) {
  return (
    <div className='min-h-screen bg-slate-50 dark:bg-slate-900'>
      <div className='mx-auto max-w-[1400px] space-y-4 px-4 py-6 sm:px-6 lg:space-y-5 lg:py-8 min-[1800px]:max-w-[1760px]'>
        {children}
      </div>
    </div>
  )
}

export function DetalleCargando({
  label,
  children,
}: {
  /** "Cargando cliente" */
  label: string
  /** Esqueleto de la primera pestaña; si no, dos tarjetas de datos */
  children?: ReactNode
}) {
  return (
    <PaginaDetalle>
      <ZonaEsqueleto label={label} className='space-y-4 lg:space-y-5'>
        <div className='relative h-56 overflow-hidden rounded-3xl bg-gradient-to-br from-[#d42f2f] via-[#c62828] to-[#8e1620]'>
          <MonogramaRyR className='absolute -right-6 -top-6 h-[150%] text-[#7d0f18]/35' />
          <div className='relative space-y-4 p-6 motion-safe:animate-pulse'>
            <div className='h-4 w-24 rounded bg-white/25' />
            <div className='flex gap-4'>
              <div className='h-16 w-16 flex-shrink-0 rounded-xl bg-white/30' />
              <div className='flex-1 space-y-3 pt-1'>
                <div className='h-7 w-2/3 max-w-sm rounded bg-white/30' />
                <div className='h-4 w-1/2 max-w-xs rounded bg-white/25' />
              </div>
            </div>
          </div>
        </div>
        <Hueso className='h-14 w-full rounded-2xl' />
        {children ?? (
          <div className='grid gap-4 md:grid-cols-2 lg:gap-5'>
            <Hueso className='h-72 rounded-2xl' />
            <Hueso className='h-72 rounded-2xl' />
          </div>
        )}
      </ZonaEsqueleto>
    </PaginaDetalle>
  )
}

/** "No encontrado" y errores: qué pasó y cómo salir */
export function DetalleAviso({
  titulo,
  mensaje,
  volver,
  onReintentar,
  pila,
}: {
  titulo: string
  mensaje: string
  volver: { label: string; href: string }
  onReintentar?: () => void
  /** Traza del error (solo en desarrollo) */
  pila?: string
}) {
  return (
    <PaginaDetalle>
      <div
        role='alert'
        className={`${SUPERFICIE} mx-auto mt-6 grid max-w-3xl overflow-hidden sm:mt-16 sm:grid-cols-[13rem_1fr]`}
      >
        <div
          aria-hidden
          className='relative h-28 overflow-hidden bg-gradient-to-br from-[#d42f2f] via-[#c62828] to-[#8e1620] sm:h-auto sm:[clip-path:polygon(0_0,100%_0,calc(100%_-_2.5rem)_100%,0_100%)]'
        >
          <MonogramaRyR className='absolute -left-4 top-1/2 h-[120%] -translate-y-1/2 text-[#7d0f18]/45' />
        </div>
        <div className='min-w-0 p-6 sm:py-10 sm:pl-4 sm:pr-10'>
          <h1 className='font-[family-name:var(--font-jakarta)] text-2xl font-bold tracking-tight text-slate-900 dark:text-white'>
            {titulo}
          </h1>
          <p className='mt-2 break-words text-slate-600 dark:text-slate-300'>
            {mensaje}
          </p>
          {pila ? (
            <pre className='mt-4 max-h-48 overflow-auto whitespace-pre-wrap rounded-lg bg-slate-100 p-3 text-xs text-slate-700 dark:bg-slate-900 dark:text-slate-300'>
              {pila}
            </pre>
          ) : null}
          <div className='mt-6 flex flex-wrap items-center gap-2'>
            {onReintentar ? (
              <BotonPrincipal
                variante='marca'
                icon={RefreshCw}
                onClick={onReintentar}
              >
                Reintentar
              </BotonPrincipal>
            ) : null}
            <Link
              href={volver.href}
              className='inline-flex h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-700'
            >
              <ArrowLeft className='h-4 w-4' />
              {volver.label}
            </Link>
          </div>
        </div>
      </div>
    </PaginaDetalle>
  )
}
