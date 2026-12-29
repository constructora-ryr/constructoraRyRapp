/** Linderos de la casa, cada uno con su insignia de color. */

'use client'

import { Compass } from 'lucide-react'

import { LINDEROS } from '@/modules/viviendas/constants/linderos'
import type { Vivienda } from '@/modules/viviendas/types'
import { TarjetaDetalle } from '@/shared/components/detalle'
import { cn } from '@/shared/utils/helpers'

export function TarjetaLinderos({
  vivienda,
  className,
}: {
  vivienda: Vivienda
  className?: string
}) {
  return (
    <TarjetaDetalle
      icon={Compass}
      tono='naranja'
      titulo='Linderos'
      className={className}
    >
      <dl className='grid gap-x-8 gap-y-4 py-1 md:grid-cols-2'>
        {LINDEROS.map(l => (
          <div key={l.campo} className='flex min-w-0 items-start gap-3'>
            <span
              aria-hidden
              className={cn(
                'flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-xs font-bold text-white',
                l.color
              )}
            >
              {l.letra}
            </span>
            <div className='min-w-0'>
              <dt className='text-[13px] text-slate-600 dark:text-slate-400'>
                {l.nombre}
              </dt>
              <dd
                className={cn(
                  'break-words text-sm leading-relaxed',
                  vivienda[l.campo]
                    ? 'text-slate-900 dark:text-white'
                    : 'text-slate-500 dark:text-slate-400'
                )}
              >
                {vivienda[l.campo] || 'Sin registrar'}
              </dd>
            </div>
          </div>
        ))}
      </dl>
    </TarjetaDetalle>
  )
}
