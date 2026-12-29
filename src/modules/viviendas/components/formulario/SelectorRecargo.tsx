/**
 * Recargos por esquinera configurados, como tarjetas para elegir uno. Si la
 * vivienda (en edición) tiene un valor que ya no está en la configuración,
 * se muestra también como opción para no perderlo.
 */

'use client'

import { Check, TrendingUp } from 'lucide-react'

import { cn } from '@/lib/utils'
import { AVISO, OPCION } from '@/shared/components/accordion-wizard'

import type { ConfiguracionRecargo } from '../../types'
import { formatCurrency } from '../../utils'

export function SelectorRecargo({
  recargos,
  valor,
  onSeleccionar,
  bloqueado,
  error,
}: {
  recargos: ConfiguracionRecargo[]
  valor: number
  onSeleccionar: (valor: number) => void
  bloqueado?: boolean
  error?: boolean
}) {
  const opciones = recargos.map(r => ({
    clave: r.id,
    nombre: r.nombre,
    valor: Number(r.valor),
  }))
  if (valor > 0 && !opciones.some(o => o.valor === valor))
    opciones.push({ clave: 'actual', nombre: 'Valor actual', valor })

  if (opciones.length === 0) {
    return (
      <p className={AVISO.ambar}>No hay recargos por esquinera configurados.</p>
    )
  }

  return (
    <div
      role='radiogroup'
      aria-label='Recargo por esquinera'
      className={cn(
        'grid grid-cols-1 gap-2 rounded-xl sm:grid-cols-2',
        error && OPCION.grupoError
      )}
    >
      {opciones.map(o => {
        const activo = o.valor === valor
        return (
          <button
            key={o.clave}
            type='button'
            role='radio'
            aria-checked={activo}
            disabled={bloqueado}
            onClick={() => onSeleccionar(o.valor)}
            className={cn(
              'flex items-center gap-3 rounded-lg p-3 text-left disabled:cursor-not-allowed disabled:opacity-60',
              OPCION.base,
              activo ? OPCION.tarjetaElegida : OPCION.libre
            )}
          >
            <span className={activo ? OPCION.iconoElegido : OPCION.icono}>
              {activo ? (
                <Check className='h-4 w-4' />
              ) : (
                <TrendingUp className='h-4 w-4' />
              )}
            </span>
            <span className='min-w-0'>
              <span className='block text-sm font-semibold text-slate-900 dark:text-white'>
                + {formatCurrency(o.valor)}
              </span>
              <span className='block break-words text-[13px] leading-snug text-slate-600 dark:text-slate-400'>
                {o.nombre}
              </span>
            </span>
          </button>
        )
      })}
    </div>
  )
}
