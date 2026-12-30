'use client'

/**
 * Anular una devolución registrada por error (solo administradores). El
 * dinero vuelve a quedar por devolver; el comprobante y los datos se
 * conservan en Documentos y en el historial.
 */

import { useState } from 'react'

import { useQueryClient } from '@tanstack/react-query'
import { AlertCircle, AlertTriangle, Ban, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

import { formatDateCompact } from '@/lib/utils/date.utils'
import {
  BotonPrincipal,
  BotonSecundario,
  formatCOP,
} from '@/shared/components/list-page'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/shared/components/ui/dialog'
import { FormSelect } from '@/shared/components/ui/form-select'

import {
  MOTIVOS_ANULAR_DEVOLUCION,
  type MotivoAnularDevolucion,
} from '../../utils/devolucion-excedente'
import { CabeceraModalAbono } from '../modal-registro-pago/CabeceraModalAbono'
import { modalAbonoStyles as s } from '../modal-registro-pago/ModalRegistroPago.styles'

import { refrescarDevolucion } from './refrescar-devolucion'

const MAX_DETALLE = 300

export interface DevolucionPorAnular {
  negociacionId: string
  /** Solo si es la devolución de un pago de más */
  pagoExcedenteId?: string
  monto: number
  fecha?: string | null
  metodo?: string | null
}

export function AnularDevolucionModal({
  devolucion,
  nombreCliente,
  onClose,
}: {
  devolucion: DevolucionPorAnular
  nombreCliente: string
  onClose: () => void
}) {
  const queryClient = useQueryClient()
  const [motivo, setMotivo] = useState<MotivoAnularDevolucion | ''>('')
  const [detalle, setDetalle] = useState('')
  const [anulando, setAnulando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const detalleObligatorio = motivo === 'Otro'
  const valido = motivo !== '' && (!detalleObligatorio || !!detalle.trim())

  const anular = async () => {
    if (!valido || anulando) return
    setAnulando(true)
    setError(null)
    try {
      const res = await fetch(
        '/api/negociaciones/anular-devolucion-excedente',
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            negociacion_id: devolucion.negociacionId,
            pago_excedente_id: devolucion.pagoExcedenteId,
            motivo_categoria: motivo,
            motivo_detalle: detalle.trim() || undefined,
          }),
        }
      )
      if (!res.ok) {
        const cuerpo = (await res.json().catch(() => ({}))) as {
          error?: string
        }
        throw new Error(cuerpo.error ?? 'No se pudo anular la devolución')
      }
      toast.success('Devolución anulada', {
        description: `${formatCOP(devolucion.monto)} vuelven a quedar por devolver.`,
      })
      void refrescarDevolucion(queryClient)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error inesperado')
      setAnulando(false)
    }
  }

  return (
    <Dialog open onOpenChange={abierta => !abierta && !anulando && onClose()}>
      <DialogContent
        className={s.dialogo}
        onInteractOutside={e => e.preventDefault()}
      >
        <DialogTitle className='sr-only'>Anular devolución</DialogTitle>
        <DialogDescription className='sr-only'>
          Deshacer la devolución registrada a {nombreCliente}
        </DialogDescription>
        <CabeceraModalAbono
          icon={Ban}
          titulo='Anular devolución'
          subtitulo={nombreCliente}
        />

        <div className={s.cuerpo}>
          <div className='flex flex-wrap items-baseline justify-between gap-x-3'>
            <p className='text-xl font-bold tabular-nums text-slate-900 dark:text-white'>
              {formatCOP(devolucion.monto)}
            </p>
            <p className='text-sm text-slate-600 dark:text-slate-400'>
              {[
                devolucion.metodo,
                devolucion.fecha ? formatDateCompact(devolucion.fecha) : null,
              ]
                .filter(Boolean)
                .join(' · ')}
            </p>
          </div>

          <div className={s.avisoAmbar}>
            <AlertTriangle
              aria-hidden
              className='mt-0.5 h-4 w-4 flex-shrink-0'
            />
            <p>
              <strong>El dinero vuelve a quedar por devolver</strong> y podrás
              registrarlo otra vez. El comprobante no se borra: queda marcado
              como anulado en los documentos del cliente.
            </p>
          </div>

          <div>
            <label htmlFor='motivo-anular' className={s.label}>
              ¿Por qué se anula? <span className={s.obligatorio}>*</span>
            </label>
            <FormSelect
              id='motivo-anular'
              className={s.input}
              value={motivo}
              disabled={anulando}
              onChange={e =>
                setMotivo(e.target.value as MotivoAnularDevolucion | '')
              }
            >
              <option value=''>Seleccionar motivo…</option>
              {MOTIVOS_ANULAR_DEVOLUCION.map(m => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </FormSelect>
          </div>

          <div>
            <label htmlFor='detalle-anular' className={s.label}>
              Detalle{' '}
              {detalleObligatorio ? (
                <span className={s.obligatorio}>*</span>
              ) : (
                <span className={s.opcional}>(opcional)</span>
              )}
            </label>
            <textarea
              id='detalle-anular'
              rows={2}
              maxLength={MAX_DETALLE}
              value={detalle}
              disabled={anulando}
              onChange={e => setDetalle(e.target.value)}
              placeholder='Ej: se registró en el cliente equivocado…'
              className={`${s.input} resize-none`}
            />
          </div>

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
            disabled={!valido}
            onClick={() => void anular()}
          >
            {anulando ? (
              'Anulando…'
            ) : (
              <span>
                Anular<span className='max-sm:sr-only'> devolución</span>
              </span>
            )}
          </BotonPrincipal>
        </div>
      </DialogContent>
    </Dialog>
  )
}
