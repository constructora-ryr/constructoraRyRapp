/**
 * Campo de las pantallas de acceso: etiqueta conectada al input, ícono a la
 * izquierda, acción opcional a la derecha (ver contraseña) y ayuda o aviso
 * debajo.
 */

import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react'

import type { LucideIcon } from 'lucide-react'

import { cn } from '@/shared/utils/helpers'

interface CampoAuthProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string
  label: string
  icon: LucideIcon
  /** Botón dentro del campo, a la derecha */
  accion?: ReactNode
  /** Texto bajo el campo (aviso de Bloq Mayús, requisitos…) */
  ayuda?: ReactNode
}

export const CampoAuth = forwardRef<HTMLInputElement, CampoAuthProps>(
  function CampoAuth(
    { id, label, icon: Icon, accion, ayuda, className, ...input },
    ref
  ) {
    return (
      <div>
        <label
          htmlFor={id}
          className='mb-2 block text-sm font-semibold text-zinc-800 dark:text-zinc-200'
        >
          {label}
        </label>
        <div className='group relative'>
          <Icon
            aria-hidden
            className='pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-zinc-500 transition-colors group-focus-within:text-[#c62828] dark:text-zinc-400 dark:group-focus-within:text-red-400'
          />
          <input
            ref={ref}
            id={id}
            className={cn(
              'h-14 w-full rounded-lg border border-zinc-300 bg-zinc-50 pl-12 text-base text-zinc-900 transition-colors placeholder:text-zinc-500 hover:border-zinc-400 focus:border-[#c62828] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#c62828] disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white dark:placeholder:text-zinc-500 dark:hover:border-zinc-600 dark:focus:border-red-500 dark:focus:bg-zinc-900 dark:focus:ring-red-500',
              accion ? 'pr-14' : 'pr-4',
              className
            )}
            {...input}
          />
          {accion ? (
            <div className='absolute right-2 top-1/2 -translate-y-1/2'>
              {accion}
            </div>
          ) : null}
        </div>
        {ayuda ? <div className='mt-1.5 text-xs'>{ayuda}</div> : null}
      </div>
    )
  }
)

/** Botón principal de las pantallas de acceso (rojo de la marca) */
export function BotonAuth({
  children,
  className,
  ...boton
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={cn(
        'group inline-flex h-14 w-full items-center justify-center gap-2 rounded-lg bg-[#c62828] px-4 text-base font-semibold text-white transition-[background-color,transform] hover:bg-[#a81f22] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c62828] focus-visible:ring-offset-2 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100 dark:focus-visible:ring-white dark:focus-visible:ring-offset-[#0e0e11]',
        className
      )}
      {...boton}
    >
      {children}
    </button>
  )
}

/** Aviso dentro del formulario (error, advertencia o éxito) */
export function AvisoAuth({
  tono,
  icon: Icon,
  children,
}: {
  tono: 'error' | 'aviso' | 'exito'
  icon: LucideIcon
  children: ReactNode
}) {
  return (
    <div
      role={tono === 'exito' ? 'status' : 'alert'}
      className={cn(
        'flex items-start gap-2.5 rounded-lg border px-4 py-3 text-sm',
        tono === 'error' &&
          'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200',
        tono === 'aviso' &&
          'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200',
        tono === 'exito' &&
          'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200'
      )}
    >
      <Icon className='mt-0.5 h-4 w-4 flex-shrink-0' />
      <div className='min-w-0'>{children}</div>
    </div>
  )
}
