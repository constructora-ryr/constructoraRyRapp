'use client'

import { ArrowRightLeft, Banknote, FileCheck } from 'lucide-react'

import { TEMA_DOCUMENTOS } from '@/shared/documentos/config/documentos-tema'
import { cn } from '@/shared/utils/helpers'

import type { MetodoPago, ModoRegistro } from '../../types'

import { modalAbonoStyles as s } from './ModalRegistroPago.styles'

interface MetodosPagoProps {
  modo: ModoRegistro
  metodosDisponibles: MetodoPago[]
  metodoPago: MetodoPago | null
  onMetodoChange: (metodo: MetodoPago) => void
}

const ICONO_METODO: Partial<
  Record<MetodoPago, React.ComponentType<{ className?: string }>>
> = {
  Efectivo: Banknote,
  Transferencia: ArrowRightLeft,
  Cheque: FileCheck,
}

export function MetodosPago({
  modo,
  metodosDisponibles,
  metodoPago,
  onMetodoChange,
}: MetodosPagoProps) {
  return (
    <div>
      <p id='metodo-pago-titulo' className={s.label}>
        ¿Cómo se recibió? <span className={s.obligatorio}>*</span>
      </p>

      <div
        role='radiogroup'
        aria-labelledby='metodo-pago-titulo'
        className={cn(
          'grid gap-2',
          metodosDisponibles.length === 3 ? 'grid-cols-3' : 'grid-cols-2'
        )}
      >
        {metodosDisponibles.map(metodo => {
          const Icono = ICONO_METODO[metodo] ?? ArrowRightLeft
          const activo = metodoPago === metodo
          return (
            <button
              key={metodo}
              type='button'
              role='radio'
              aria-checked={activo}
              onClick={() => onMetodoChange(metodo)}
              className={cn(
                'flex min-h-11 flex-col items-center justify-center gap-1 rounded-lg border px-1 py-2 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c62828] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 sm:min-h-10 sm:flex-row sm:gap-2 sm:text-sm',
                activo
                  ? TEMA_DOCUMENTOS.activo
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
              )}
            >
              <Icono className='h-4 w-4 flex-shrink-0' />
              {metodo}
            </button>
          )
        })}
      </div>

      {modo === 'desembolso' ? (
        <p className={s.ayuda}>
          Los desembolsos de entidades llegan por transferencia o cheque, no en
          efectivo.
        </p>
      ) : null}
    </div>
  )
}
