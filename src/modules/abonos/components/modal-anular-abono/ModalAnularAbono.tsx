'use client'

import { memo, useEffect, useState, type ReactNode } from 'react'

import { motion } from 'framer-motion'
import {
  AlertCircle,
  AlertTriangle,
  Ban,
  Check,
  Home,
  Loader2,
  User,
  X,
} from 'lucide-react'

import { formatDateCompact } from '@/lib/utils/date.utils'
import { FilaDato, ListaDatos } from '@/shared/components/detalle'
import {
  BotonPrincipal,
  BotonSecundario,
  formatCOP,
} from '@/shared/components/list-page'
import { FormSelect } from '@/shared/components/ui/form-select'

import type { MotivoAnulacion } from '../../types'
import { formatearNumeroRecibo } from '../../utils/formato-recibo'
import { fuenteVisual } from '../lista/fuente-visual'
import { CabeceraModalAbono } from '../modal-registro-pago/CabeceraModalAbono'
import { modalAbonoStyles as s } from '../modal-registro-pago/ModalRegistroPago.styles'

import { useModalAnularAbono } from './useModalAnularAbono'

/**
 * Textarea con estado propio: el padre no se vuelve a pintar en cada tecla.
 */
const TextareaDetalle = memo(function TextareaDetalle({
  onChange,
  disabled,
  detalleObligatorio,
  maxChars,
}: {
  onChange: (valor: string) => void
  disabled: boolean
  detalleObligatorio: boolean
  maxChars: number
}) {
  const [value, setValue] = useState('')

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const nueva = e.target.value
    if (nueva.length <= maxChars) {
      setValue(nueva)
      onChange(nueva)
    }
  }

  return (
    <div>
      <label htmlFor='motivo-detalle' className={s.label}>
        Detalle{' '}
        {detalleObligatorio ? (
          <span className={s.obligatorio}>*</span>
        ) : (
          <span className={s.opcional}>(opcional)</span>
        )}
        <span className='ml-auto text-xs font-normal tabular-nums text-slate-600 dark:text-slate-400'>
          {value.length}/{maxChars}
        </span>
      </label>
      <textarea
        id='motivo-detalle'
        rows={2}
        className={`${s.input} resize-none`}
        placeholder={
          detalleObligatorio
            ? 'Describe el motivo de la anulación…'
            : 'Información adicional…'
        }
        value={value}
        onChange={handleChange}
        disabled={disabled}
      />
    </div>
  )
})

// Sin isOpen: quien la usa controla el montaje con {cond && <Modal />}
interface ModalAnularAbonoProps {
  abono: {
    id: string
    numero_recibo: string | number
    monto: number
    fecha_abono: string
    /** Nombre completo del cliente (opcional, para confirmación visual) */
    cliente_nombre?: string
    /** Texto de vivienda, ej: "Mz.A Casa No. 5" (opcional) */
    vivienda_info?: string
    /** Nombre del proyecto (opcional) */
    proyecto_nombre?: string
    /** Tipo/nombre de la fuente de pago (opcional) */
    fuente_tipo?: string
  }
  onClose: () => void
  /** Callback automático ~2s después de anulación exitosa. Debe cerrar el modal y refrescar datos. */
  onAnulacionExitosa?: () => void
}

/** Va sobre el visor del recibo, por eso el z-index alto */
function Carcasa({
  etiqueta,
  onFondo,
  children,
}: {
  etiqueta: string
  onFondo?: () => void
  children: ReactNode
}) {
  return (
    <div
      className='fixed inset-0 z-[10001] flex items-center justify-center bg-slate-950/70 p-2 sm:p-4'
      onClick={onFondo}
    >
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className='flex max-h-[92dvh] w-full max-w-md flex-col overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-900'
        onClick={e => e.stopPropagation()}
        role='dialog'
        aria-modal='true'
        aria-label={etiqueta}
      >
        {children}
      </motion.div>
    </div>
  )
}

export function ModalAnularAbono({
  abono,
  onClose,
  onAnulacionExitosa,
}: ModalAnularAbonoProps) {
  const {
    motivoCategoria,
    detalleObligatorio,
    formularioValido,
    anulando,
    error,
    exitoso,
    motivos,
    detalleMaxChars,
    handleMotivoChange,
    handleDetalleChange,
    handleConfirmar,
  } = useModalAnularAbono({ abono, onAnulacionExitosa })

  const bloqueado = anulando || exitoso

  useEffect(() => {
    if (bloqueado) return
    const alPresionar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', alPresionar)
    return () => document.removeEventListener('keydown', alPresionar)
  }, [bloqueado, onClose])

  const recibo = formatearNumeroRecibo(abono.numero_recibo)

  if (exitoso) {
    return (
      <Carcasa etiqueta='Abono anulado'>
        <div role='status' className='flex items-center gap-3 p-5'>
          <span className='flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white'>
            <Check aria-hidden className='h-6 w-6' strokeWidth={2.5} />
          </span>
          <div className='min-w-0'>
            <p className='font-[family-name:var(--font-jakarta)] text-lg font-bold leading-snug text-slate-900 dark:text-white'>
              Abono anulado
            </p>
            <p className='text-sm text-slate-600 dark:text-slate-400'>
              El recibo {recibo} ya no cuenta en los saldos.
            </p>
          </div>
        </div>
      </Carcasa>
    )
  }

  const fuente = abono.fuente_tipo ? fuenteVisual(abono.fuente_tipo) : null

  return (
    <Carcasa etiqueta='Anular abono' onFondo={bloqueado ? undefined : onClose}>
      <CabeceraModalAbono
        icon={Ban}
        titulo='Anular abono'
        subtitulo={`Recibo ${recibo}`}
        accion={
          <button
            type='button'
            onClick={onClose}
            disabled={bloqueado}
            aria-label='Cerrar'
            className='flex h-10 w-10 items-center justify-center rounded-lg border border-white/40 bg-black/10 transition-colors hover:bg-black/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-50'
          >
            <X className='h-4 w-4' />
          </button>
        }
      />

      <div className={s.cuerpo}>
        <div>
          <div className='flex flex-wrap items-baseline justify-between gap-x-3 pb-2'>
            <p className='text-xl font-bold tabular-nums text-slate-900 dark:text-white'>
              {formatCOP(abono.monto)}
            </p>
            <p className='text-sm text-slate-600 dark:text-slate-400'>
              {formatDateCompact(abono.fecha_abono)}
            </p>
          </div>
          {abono.cliente_nombre || abono.vivienda_info || fuente ? (
            <ListaDatos className='my-0 border-y border-slate-200 dark:border-slate-700/60'>
              {abono.cliente_nombre ? (
                <FilaDato icon={User} tono='azul' label='Cliente'>
                  {abono.cliente_nombre}
                </FilaDato>
              ) : null}
              {abono.vivienda_info ? (
                <FilaDato
                  icon={Home}
                  tono='marca'
                  label={
                    abono.proyecto_nombre
                      ? `Vivienda en ${abono.proyecto_nombre}`
                      : 'Vivienda'
                  }
                >
                  {abono.vivienda_info}
                </FilaDato>
              ) : null}
              {fuente ? (
                <FilaDato
                  icon={fuente.icon}
                  tono={fuente.tono}
                  label='Fuente de pago'
                >
                  {abono.fuente_tipo}
                </FilaDato>
              ) : null}
            </ListaDatos>
          ) : null}
        </div>

        <div className={s.avisoAmbar}>
          <AlertTriangle className='mt-0.5 h-4 w-4 flex-shrink-0' />
          <p>
            <strong>No se puede deshacer.</strong> El saldo de la fuente y de la
            negociación se recalcula automáticamente.
          </p>
        </div>

        <div>
          <label htmlFor='motivo-categoria' className={s.label}>
            Motivo de la anulación <span className={s.obligatorio}>*</span>
          </label>
          <FormSelect
            id='motivo-categoria'
            className={s.input}
            value={motivoCategoria}
            onChange={e =>
              handleMotivoChange(e.target.value as MotivoAnulacion | '')
            }
            disabled={anulando}
          >
            <option value=''>Seleccionar motivo…</option>
            {motivos.map(m => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </FormSelect>
        </div>

        <TextareaDetalle
          onChange={handleDetalleChange}
          disabled={anulando}
          detalleObligatorio={detalleObligatorio}
          maxChars={detalleMaxChars}
        />

        {error ? (
          <div role='alert' className={s.avisoError}>
            <AlertCircle className='mt-0.5 h-4 w-4 flex-shrink-0' />
            <p>{error}</p>
          </div>
        ) : null}
      </div>

      <div className={s.pie}>
        <BotonSecundario onClick={onClose} disabled={anulando}>
          Cancelar
        </BotonSecundario>
        <BotonPrincipal
          variante='marca'
          icon={anulando ? Loader2 : Ban}
          cargando={anulando}
          disabled={!formularioValido}
          onClick={handleConfirmar}
        >
          {anulando ? 'Anulando…' : 'Anular abono'}
        </BotonPrincipal>
      </div>
    </Carcasa>
  )
}
