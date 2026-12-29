'use client'

import { AlertCircle, AlertTriangle, Lock } from 'lucide-react'

import { formatCOP } from '@/shared/components/list-page'
import { cn } from '@/shared/utils/helpers'

import type { ModoRegistro } from '../../types'

import { modalAbonoStyles as s } from './ModalRegistroPago.styles'

/** "2500000" → "2.500.000" */
export function formatMontoDisplay(value: string): string {
  const raw = value.replace(/[^0-9]/g, '')
  return raw ? Number(raw).toLocaleString('es-CO') : ''
}

/** Campo del monto: el dato más importante del formulario */
export function InputMonto({
  id,
  valor,
  onChange,
  conError = false,
}: {
  id: string
  valor: string
  onChange: (value: string) => void
  conError?: boolean
}) {
  return (
    <div
      className={cn(
        'flex items-center rounded-lg border bg-white transition-colors focus-within:ring-2 dark:bg-slate-800',
        conError
          ? 'border-red-500 focus-within:ring-red-500/20'
          : 'border-slate-300 focus-within:border-[#c62828] focus-within:ring-[#c62828]/20 dark:border-slate-700'
      )}
    >
      <span
        aria-hidden
        className='select-none pl-3 text-xl font-semibold text-slate-500 dark:text-slate-400'
      >
        $
      </span>
      <input
        id={id}
        type='text'
        inputMode='numeric'
        autoComplete='off'
        value={formatMontoDisplay(valor)}
        onChange={e => onChange(e.target.value.replace(/[^0-9]/g, ''))}
        placeholder='0'
        aria-invalid={conError || undefined}
        className='h-12 min-w-0 flex-1 bg-transparent pl-1.5 pr-3 text-xl font-bold tabular-nums text-slate-900 outline-none placeholder:text-slate-400 dark:text-white dark:placeholder:text-slate-500'
      />
    </div>
  )
}

interface CampoMontoPagoProps {
  modo: ModoRegistro
  monto: string
  onMontoChange: (value: string) => void
  montoAprobado: number
  /** "aprobado" (créditos) o "asignado" (subsidios) */
  etiquetaMonto: string
  saldoPendiente: number
  excedente: number
  esAdmin: boolean
  valorCuota?: number
  error?: string
}

export function CampoMontoPago({
  modo,
  monto,
  onMontoChange,
  montoAprobado,
  etiquetaMonto,
  saldoPendiente,
  excedente,
  esAdmin,
  valorCuota,
  error,
}: CampoMontoPagoProps) {
  if (modo === 'desembolso') {
    return (
      <div>
        <p className={s.label}>Monto del desembolso</p>
        <div className='flex h-12 items-center justify-between gap-3 rounded-lg bg-slate-100 px-3 dark:bg-slate-800'>
          <span className='text-xl font-bold tabular-nums text-slate-900 dark:text-white'>
            {formatCOP(montoAprobado)}
          </span>
          <Lock
            className='h-4 w-4 flex-shrink-0 text-slate-500 dark:text-slate-400'
            aria-hidden
          />
        </div>
        <p className={s.ayuda}>
          La entidad desembolsa el valor {etiquetaMonto} en un solo pago, por
          eso este monto es fijo.
        </p>
      </div>
    )
  }

  const atajos = [
    { etiqueta: 'Todo el saldo', valor: saldoPendiente },
    ...(valorCuota && valorCuota < saldoPendiente
      ? [{ etiqueta: 'Una cuota', valor: valorCuota }]
      : []),
  ].filter(a => a.valor > 0)

  const mensajeError =
    error ??
    (excedente > 0 && !esAdmin
      ? `Supera el saldo pendiente en ${formatCOP(excedente)}`
      : undefined)

  return (
    <div>
      <label htmlFor='monto-abono' className={s.label}>
        Monto recibido <span className={s.obligatorio}>*</span>
      </label>
      <InputMonto
        id='monto-abono'
        valor={monto}
        onChange={onMontoChange}
        conError={!!mensajeError}
      />

      {mensajeError ? (
        <p className={s.error} role='alert'>
          <AlertCircle className='mt-0.5 h-3.5 w-3.5 flex-shrink-0' />
          {mensajeError}
        </p>
      ) : excedente > 0 ? (
        <div className={cn(s.avisoAmbar, 'mt-2')}>
          <AlertTriangle className='mt-0.5 h-4 w-4 flex-shrink-0' />
          <p>
            <strong>Supera el saldo en {formatCOP(excedente)}.</strong> Se
            registrará como devolución pendiente al cliente.
          </p>
        </div>
      ) : null}

      {atajos.length > 0 ? (
        <div className='mt-2 flex flex-wrap gap-2'>
          {atajos.map(a => (
            <button
              key={a.etiqueta}
              type='button'
              onClick={() => onMontoChange(String(a.valor))}
              className='min-h-10 rounded-lg border border-slate-300 px-3 text-[13px] font-semibold tabular-nums text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c62828] dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 sm:min-h-8'
            >
              {a.etiqueta} · {formatCOP(a.valor)}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}
