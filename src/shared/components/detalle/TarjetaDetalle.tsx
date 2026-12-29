'use client'

/**
 * Piezas de las pestañas de detalle: tarjeta, renglón de dato y estado vacío.
 *
 * Escala de tamaños (para que no todo compita):
 * 1. Protagonista, uno por página: el encabezado rojo (24 px)
 * 2. Título de sección: 16 px, cabecera clara con ficha de color pequeña
 * 3. Dato: ícono en cuadro de 32 px, valor 14 px, etiqueta 13 px
 * 4. Apoyo (fechas, notas): 13 px en gris
 */

import type { ReactNode } from 'react'

import type { LucideIcon } from 'lucide-react'
import { Copy } from 'lucide-react'
import { toast } from 'sonner'

import { cn } from '@/shared/utils/helpers'

import { ficha, type Tono } from './tonos'

/** Superficie blanca común (para tarjetas con contenido propio) */
export const SUPERFICIE =
  'rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 dark:bg-slate-800/60 dark:shadow-none dark:ring-slate-700/60'

/** Título de tarjeta */
export const TITULO_TARJETA =
  'font-[family-name:var(--font-jakarta)] text-base font-bold leading-tight tracking-tight text-slate-900 dark:text-white'

/** Enlace o botón de texto a la derecha del título */
export const ACCION_TARJETA =
  'inline-flex min-h-10 flex-shrink-0 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-[#c62828] transition-colors hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c62828] dark:text-red-400 dark:hover:bg-red-500/10'

/** Enlace o botón de texto en la cabecera de una tarjeta */
export const ACCION_CABECERA =
  '-my-1 inline-flex min-h-10 flex-shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-sm font-semibold text-[#c62828] transition-colors hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c62828] dark:text-red-400 dark:hover:bg-red-500/10'

/**
 * Cabecera clara con una ficha oscura pequeña, cortada en diagonal como el
 * logo. Es igual en todas las secciones: el color queda para los datos y los
 * estados. La ficha lleva un ícono o un código.
 */
export function CabeceraTarjeta({
  icon: Icon,
  marca,
  bloque,
  titulo,
  descripcion,
  accion,
  className,
}: {
  icon?: LucideIcon
  /** Reemplaza al ícono: código de la casa, nombre de la manzana… */
  marca?: ReactNode
  /** Degradado propio del bloque: solo para mostrar un estado */
  bloque?: string
  titulo: ReactNode
  descripcion?: ReactNode
  accion?: ReactNode
  className?: string
}) {
  return (
    <header
      className={cn(
        'flex min-h-14 items-center gap-3 border-b border-slate-200 px-4 py-2.5 dark:border-slate-700/60 sm:px-5',
        className
      )}
    >
      <span
        aria-hidden={marca ? undefined : true}
        className={cn(
          'flex h-8 min-w-10 flex-shrink-0 items-center justify-center self-start rounded-l-lg pl-2 pr-3.5 font-[family-name:var(--font-jakarta)] text-sm font-bold text-white [clip-path:polygon(0_0,100%_0,calc(100%_-_0.5rem)_100%,0_100%)]',
          bloque
            ? cn('bg-gradient-to-br', bloque)
            : 'bg-zinc-800 dark:bg-zinc-600'
        )}
      >
        {marca ?? (Icon ? <Icon className='h-4 w-4' /> : null)}
      </span>
      <div className='flex min-h-8 min-w-0 flex-1 flex-wrap items-center justify-between gap-x-4 gap-y-2'>
        <div className='min-w-0'>
          <h2 className={cn(TITULO_TARJETA, 'break-words')}>{titulo}</h2>
          {descripcion ? (
            <div className='mt-0.5 text-[13px] text-slate-600 dark:text-slate-400'>
              {descripcion}
            </div>
          ) : null}
        </div>
        {accion}
      </div>
    </header>
  )
}

export function TarjetaDetalle({
  icon,
  titulo,
  descripcion,
  accion,
  children,
  className,
}: {
  /** Con ícono lleva cabecera propia; sin él, solo el título */
  icon?: LucideIcon
  titulo: ReactNode
  descripcion?: ReactNode
  accion?: ReactNode
  children: ReactNode
  className?: string
}) {
  if (icon) {
    return (
      <section
        className={cn(SUPERFICIE, 'flex flex-col overflow-hidden', className)}
      >
        <CabeceraTarjeta
          icon={icon}
          titulo={titulo}
          descripcion={descripcion}
          accion={accion}
        />
        <div className='flex flex-1 flex-col px-4 py-3.5 sm:px-5'>
          {children}
        </div>
      </section>
    )
  }
  return (
    <section className={cn(SUPERFICIE, 'p-5 sm:p-6', className)}>
      <header className='mb-3 flex min-h-10 flex-wrap items-center justify-between gap-x-3 gap-y-1'>
        <div className='min-w-0'>
          <h2 className={TITULO_TARJETA}>{titulo}</h2>
          {descripcion ? (
            <p className='mt-1 text-sm text-slate-600 dark:text-slate-300'>
              {descripcion}
            </p>
          ) : null}
        </div>
        {accion}
      </header>
      {children}
    </section>
  )
}

/**
 * Contenedor de FilaDato: separa los renglones con una línea. Si la tarjeta de
 * al lado es más alta, los renglones se reparten el alto (sin huecos al final).
 */
export function ListaDatos({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <dl
      className={cn(
        '-my-2 flex flex-1 flex-col divide-y divide-slate-200 dark:divide-slate-700/60',
        className
      )}
    >
      {children}
    </dl>
  )
}

/** Cuadro de color con el ícono del dato */
export function FichaIcono({
  icon: Icon,
  tono = 'gris',
  className,
}: {
  icon: LucideIcon
  tono?: Tono
  className?: string
}) {
  return (
    <span
      aria-hidden
      className={cn(
        'flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg',
        ficha(tono),
        className
      )}
    >
      <Icon className='h-4 w-4' />
    </span>
  )
}

export function FilaDato({
  icon,
  tono,
  label,
  children,
  vacio = 'Sin registrar',
  acciones,
}: {
  icon: LucideIcon
  tono?: Tono
  label: string
  /** Si es null/undefined/'' se muestra `vacio` en gris */
  children?: ReactNode
  vacio?: string
  /** Botones rápidos a la derecha (llamar, copiar…) */
  acciones?: ReactNode
}) {
  const tieneValor =
    children !== null && children !== undefined && children !== ''
  return (
    <div className='flex min-h-12 flex-auto items-center gap-3 py-2'>
      <FichaIcono icon={icon} tono={tieneValor ? tono : 'gris'} />
      <div className='min-w-0 flex-1'>
        <dt className='text-[13px] leading-snug text-slate-600 dark:text-slate-400'>
          {label}
        </dt>
        <dd
          className={cn(
            'min-w-0 break-words leading-snug',
            tieneValor
              ? 'text-sm font-semibold text-slate-900 dark:text-white'
              : 'text-sm text-slate-500 dark:text-slate-400'
          )}
        >
          {tieneValor ? children : vacio}
        </dd>
      </div>
      {tieneValor && acciones ? (
        <div className='flex flex-shrink-0 items-center gap-2'>{acciones}</div>
      ) : null}
    </div>
  )
}

/** Botón rápido de un renglón (ícono con tooltip nativo) */
export function AccionRapida({
  icon: Icon,
  label,
  href,
  onClick,
  externo,
  tono = 'gris',
}: {
  icon: LucideIcon
  tono?: Tono
  label: string
  href?: string
  onClick?: () => void
  externo?: boolean
}) {
  const cls = cn(
    'relative flex h-8 w-8 items-center justify-center rounded-full before:absolute before:-inset-1 transition-colors hover:bg-[#c62828] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c62828] dark:hover:bg-[#c62828] dark:hover:text-white',
    ficha(tono)
  )
  if (href) {
    return (
      <a
        href={href}
        title={label}
        aria-label={label}
        className={cls}
        {...(externo ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        <Icon className='h-4 w-4' />
      </a>
    )
  }
  return (
    <button
      type='button'
      onClick={onClick}
      title={label}
      aria-label={label}
      className={cls}
    >
      <Icon className='h-4 w-4' />
    </button>
  )
}

/** Copia `valor` al portapapeles; `mensaje` es el aviso ("Matrícula copiada") */
export function BotonCopiar({
  valor,
  label,
  mensaje,
}: {
  valor: string
  label: string
  mensaje: string
}) {
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(valor)
      toast.success(mensaje)
    } catch {
      toast.error('No se pudo copiar')
    }
  }
  return <AccionRapida icon={Copy} label={label} onClick={copiar} />
}

/** Estado vacío dentro de una pestaña: qué falta y cómo resolverlo */
export function VacioDetalle({
  icon: Icon,
  titulo,
  children,
  accion,
  className,
}: {
  icon: LucideIcon
  titulo: string
  children?: ReactNode
  accion?: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        SUPERFICIE,
        'flex items-stretch overflow-hidden',
        className
      )}
    >
      <div
        aria-hidden
        className='flex w-16 flex-shrink-0 items-center justify-center bg-gradient-to-br from-[#d42f2f] to-[#8e1620] pr-3 text-white [clip-path:polygon(0_0,100%_0,calc(100%_-_1rem)_100%,0_100%)] sm:w-20'
      >
        <Icon className='h-6 w-6' />
      </div>
      <div className='flex min-w-0 flex-1 flex-col items-start gap-3 p-4 pl-2 sm:flex-row sm:items-center sm:p-5 sm:pl-3'>
        <div className='min-w-0 flex-1'>
          <p className={TITULO_TARJETA}>{titulo}</p>
          {children ? (
            <p className='mt-1 max-w-[65ch] text-sm text-slate-600 dark:text-slate-300'>
              {children}
            </p>
          ) : null}
        </div>
        {accion}
      </div>
    </div>
  )
}
