'use client'

/** Estados del panel de vista previa: cargando y avisos (error / sin archivo) */

import { useEffect, useState, type ReactNode } from 'react'

import { FileText, ImageIcon, type LucideIcon } from 'lucide-react'

import { Cargador } from '@/shared/components/carga'
import { cn } from '@/shared/utils/helpers'

const btnAviso =
  'inline-flex min-h-10 items-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 dark:focus-visible:ring-white dark:focus-visible:ring-offset-slate-900'
export const btnAvisoPrimario = `${btnAviso} bg-zinc-900 text-white hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-slate-200`
export const btnAvisoSecundario = `${btnAviso} border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700`

const RENGLONES = ['w-2/3', 'w-full', 'w-11/12', 'w-full', 'w-3/4']

const BRILLO =
  'relative overflow-hidden after:absolute after:inset-0 after:-translate-x-full after:bg-gradient-to-r after:from-transparent after:to-transparent motion-safe:after:animate-cargar-brillo'

/** Segundos tras los que se avisa que el archivo sigue en camino */
const DEMORA_MS = 6000

/**
 * Silueta de lo que está por aparecer (una hoja o una imagen) con un brillo que
 * la recorre y el indicador de carga de la app en el centro.
 */
export function VisorCargando({
  label,
  forma = 'hoja',
}: {
  label: string
  forma?: 'hoja' | 'imagen'
}) {
  const [demorado, setDemorado] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setDemorado(true), DEMORA_MS)
    return () => clearTimeout(t)
  }, [])

  const esHoja = forma === 'hoja'
  return (
    <div className='pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden px-6 pb-24 pt-6 md:px-20'>
      <div
        aria-hidden
        className={cn(
          BRILLO,
          'h-full max-w-full',
          esHoja
            ? 'aspect-[1/1.3] rounded-sm bg-white shadow-lg shadow-slate-900/10 ring-1 ring-slate-900/5 after:via-slate-200/70 dark:bg-slate-800 dark:ring-white/10 dark:after:via-white/10'
            : 'w-full max-w-4xl rounded-2xl bg-gradient-to-br from-slate-200 to-slate-300/80 after:via-white/70 dark:from-slate-800 dark:to-slate-900 dark:after:via-white/10'
        )}
      >
        {esHoja ? (
          <div className='space-y-[8%] p-[9%]'>
            <div className='h-6 w-2/5 rounded bg-slate-200 dark:bg-slate-700' />
            {[0, 1, 2].map(b => (
              <div key={b} className='space-y-3'>
                {RENGLONES.map((w, i) => (
                  <div
                    key={i}
                    className={cn(
                      'h-2.5 rounded-full bg-slate-100 dark:bg-slate-700/60',
                      w
                    )}
                  />
                ))}
              </div>
            ))}
          </div>
        ) : null}
      </div>

      <div className='absolute inset-x-0 bottom-24 top-6 flex items-center justify-center px-6'>
        <div className='flex flex-col items-center rounded-2xl bg-white px-8 py-6 text-center shadow-xl shadow-slate-900/10 ring-1 ring-slate-900/5 dark:bg-slate-900 dark:ring-white/10'>
          <Cargador
            modulo='marca'
            icon={esHoja ? FileText : ImageIcon}
            label={label}
          />
          {demorado ? (
            <p className='mt-2 max-w-[15rem] text-sm text-slate-600 dark:text-slate-400'>
              Está tardando un poco más, puede ser un archivo pesado.
            </p>
          ) : null}
        </div>
      </div>
    </div>
  )
}

export function VisorAviso({
  icon: Icon,
  tono,
  titulo,
  descripcion,
  children,
}: {
  icon: LucideIcon
  tono: 'error' | 'neutro'
  titulo: string
  descripcion: string
  /** Botones de acción */
  children?: ReactNode
}) {
  return (
    <div className='absolute inset-0 flex flex-col items-center justify-center px-6 pb-12 text-center md:px-20'>
      <span
        className={cn(
          'mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm ring-1 dark:bg-slate-800',
          tono === 'error'
            ? 'text-[#c62828] ring-red-200 dark:text-red-400 dark:ring-red-900'
            : 'text-slate-500 ring-slate-300 dark:text-slate-400 dark:ring-slate-700'
        )}
      >
        <Icon className='h-7 w-7' />
      </span>
      <p className='text-base font-semibold text-slate-900 dark:text-white'>
        {titulo}
      </p>
      <p className='mt-1 max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-400'>
        {descripcion}
      </p>
      {children ? (
        <div className='mt-5 flex flex-wrap justify-center gap-2'>
          {children}
        </div>
      ) : null}
    </div>
  )
}
