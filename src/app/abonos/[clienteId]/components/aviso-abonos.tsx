/** Avisos del detalle de abonos: qué pasa con el cierre y qué hacer */

import type { ReactNode } from 'react'

import type { LucideIcon } from 'lucide-react'

import { cn } from '@/shared/utils/helpers'

const TONOS = {
  rojo: {
    caja: 'bg-red-50 ring-red-200 dark:bg-red-950/30 dark:ring-red-900',
    icono: 'text-[#c62828] dark:text-red-400',
  },
  ambar: {
    caja: 'bg-amber-50 ring-amber-200 dark:bg-amber-950/30 dark:ring-amber-900',
    icono: 'text-amber-600 dark:text-amber-400',
  },
  verde: {
    caja: 'bg-emerald-50 ring-emerald-200 dark:bg-emerald-950/30 dark:ring-emerald-900',
    icono: 'text-emerald-600 dark:text-emerald-400',
  },
}

interface AvisoAbonosProps {
  tono: keyof typeof TONOS
  icon: LucideIcon
  titulo: string
  children: ReactNode
}

export function AvisoAbonos({
  tono,
  icon: Icono,
  titulo,
  children,
}: AvisoAbonosProps) {
  return (
    <div
      role='status'
      className={cn(
        'flex items-start gap-3 rounded-2xl p-4 ring-1 ring-inset sm:px-5',
        TONOS[tono].caja
      )}
    >
      <Icono
        aria-hidden
        className={cn('mt-0.5 h-5 w-5 flex-shrink-0', TONOS[tono].icono)}
      />
      <div className='min-w-0'>
        <h2 className='text-[15px] font-bold leading-snug text-slate-900 dark:text-white'>
          {titulo}
        </h2>
        <p className='mt-0.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300'>
          {children}
        </p>
      </div>
    </div>
  )
}
