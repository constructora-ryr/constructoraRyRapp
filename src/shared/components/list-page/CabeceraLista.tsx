'use client'

import type { ReactNode } from 'react'

import { ChevronLeft, Plus } from 'lucide-react'

import Link from 'next/link'

import { MonogramaRyR } from '@/components/marca/MonogramaRyR'
import { cn } from '@/shared/utils/helpers'

import type { EstadoFiltroOpcion } from './EstadoFiltroCards'

interface CabeceraListaProps<T extends string> {
  titulo: string
  subtitulo: string
  /** Botón principal; se omite sin permiso de crear */
  accion?: { label: string; onClick: () => void }
  /** Páginas dentro de un módulo: enlace a la lista de la que cuelgan */
  volver?: { label: string; href: string }
  /** Conteos por estado: son también el filtro */
  opciones: EstadoFiltroOpcion<T>[]
  seleccionado: T
  onSeleccionar: (value: T) => void
  ariaLabel: string
  /** ListSearchToolbar */
  children: ReactNode
}

/**
 * Cabecera de las listas (Clientes, Viviendas, Proyectos, Abonos) con la identidad
 * del login y el dashboard: panel rojo con corte diagonal y, al lado, los
 * estados con su conteo y la búsqueda. Todo lo que controla la tabla vive
 * en una sola pieza.
 */
export function CabeceraLista<T extends string>({
  titulo,
  subtitulo,
  accion,
  volver,
  opciones,
  seleccionado,
  onSeleccionar,
  ariaLabel,
  children,
}: CabeceraListaProps<T>) {
  return (
    <header className='grid overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 dark:bg-slate-800/60 dark:shadow-none dark:ring-slate-700/60 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)]'>
      <div className='relative'>
        <div
          aria-hidden
          className='absolute inset-0 overflow-hidden bg-gradient-to-br from-[#d42f2f] via-[#c62828] to-[#8e1620] [clip-path:polygon(0_0,100%_0,100%_calc(100%_-_2.5rem),0_calc(100%_-_0.625rem))] lg:[clip-path:polygon(0_0,calc(100%_-_1.125rem)_0,calc(100%_-_4.125rem)_100%,0_100%)]'
        >
          <MonogramaRyR className='absolute -right-6 -top-6 h-[150%] text-[#7d0f18]/35 lg:right-0' />
        </div>
        <span
          aria-hidden
          className='absolute inset-0 bg-zinc-900 [clip-path:polygon(0_calc(100%_-_0.3125rem),100%_calc(100%_-_2.1875rem),100%_calc(100%_-_1.875rem),0_100%)] dark:bg-white lg:[clip-path:polygon(calc(100%_-_0.5625rem)_0,100%_0,calc(100%_-_3rem)_100%,calc(100%_-_3.5625rem)_100%)]'
        />
        <div className='relative flex h-full flex-col justify-between gap-4 p-5 pb-12 text-white lg:pb-5 lg:pr-20'>
          <div>
            {volver ? (
              <Link
                href={volver.href}
                className='-ml-1 mb-1 inline-flex min-h-8 items-center gap-0.5 rounded pr-1 text-sm font-medium hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white'
              >
                <ChevronLeft className='h-4 w-4' aria-hidden />
                {volver.label}
              </Link>
            ) : null}
            <h1 className='font-[family-name:var(--font-jakarta)] text-2xl font-bold leading-tight tracking-tight'>
              {titulo}
            </h1>
            <p className='mt-0.5 text-sm'>{subtitulo}</p>
          </div>
          {accion ? (
            <button
              type='button'
              onClick={accion.onClick}
              className='inline-flex min-h-10 items-center gap-1.5 self-start whitespace-nowrap rounded-lg bg-white px-4 text-sm font-semibold text-[#a81f22] transition-[background-color,transform] hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#c62828] active:scale-[0.98]'
            >
              <Plus className='h-4 w-4' />
              {accion.label}
            </button>
          ) : null}
        </div>
      </div>

      <div className='flex min-w-0 flex-col justify-between gap-3 p-4 lg:pl-2 lg:pr-5'>
        <div
          role='radiogroup'
          aria-label={ariaLabel}
          className='flex flex-wrap gap-2 lg:flex-nowrap'
        >
          {opciones.map(o => {
            const activo = o.value === seleccionado
            const Icono = o.icon
            return (
              <button
                key={o.value}
                type='button'
                role='radio'
                aria-checked={activo}
                onClick={() => onSeleccionar(o.value)}
                className={cn(
                  'relative min-w-0 grow overflow-hidden rounded-lg px-2.5 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c62828] sm:px-3 lg:basis-0',
                  // En celular: 4 estados en 2×2; con más, de a tres por fila
                  opciones.length === 4 ? 'basis-[40%]' : 'basis-[28%]',
                  activo
                    ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                    : 'bg-slate-100 text-slate-900 hover:bg-slate-200 dark:bg-slate-700/50 dark:text-white dark:hover:bg-slate-700'
                )}
              >
                <span className='flex items-center justify-between gap-2'>
                  <span
                    className={cn(
                      'font-[family-name:var(--font-jakarta)] text-lg font-bold tabular-nums leading-none tracking-tight sm:text-xl',
                      o.count === 0 &&
                        !activo &&
                        'text-slate-500 dark:text-slate-400'
                    )}
                  >
                    {o.count.toLocaleString('es-CO')}
                  </span>
                  {Icono ? (
                    <Icono
                      aria-hidden
                      className={cn(
                        'h-4 w-4 flex-shrink-0',
                        activo ? 'text-current' : o.text,
                        o.iconFilled && 'fill-current'
                      )}
                    />
                  ) : null}
                </span>
                <span
                  className={cn(
                    'mt-1 block truncate text-xs font-medium tracking-tight sm:text-[13px] sm:tracking-normal',
                    !activo && 'text-slate-600 dark:text-slate-300'
                  )}
                >
                  {o.label}
                </span>
                <span
                  aria-hidden
                  className={cn(
                    'absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r',
                    o.gradient,
                    !activo && 'hidden'
                  )}
                />
              </button>
            )
          })}
        </div>
        {children}
      </div>
    </header>
  )
}
