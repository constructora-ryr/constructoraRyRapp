'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, Loader2, Pencil } from 'lucide-react'

import { getTodayDateString } from '@/lib/utils/date.utils'
import { BotonPrincipal, BotonSecundario } from '@/shared/components/list-page'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/shared/components/ui/dialog'

import type { AbonoParaEditar } from '../../types/editar-abono.types'
import { CabeceraModalAbono } from '../modal-registro-pago/CabeceraModalAbono'
import { InputMonto } from '../modal-registro-pago/CampoMontoPago'
import { MetodosPago } from '../modal-registro-pago/MetodosPago'
import { modalAbonoStyles as styles } from '../modal-registro-pago/ModalRegistroPago.styles'

import { ComprobanteEdicion } from './ComprobanteEdicion'
import { ConfirmarCambios } from './ConfirmarCambios'
import { useModalEditarAbono } from './useModalEditarAbono'

interface ModalEditarAbonoProps {
  isOpen: boolean
  abono: AbonoParaEditar
  onClose: () => void
  onSuccess: () => void
}

export function ModalEditarAbono({
  isOpen,
  abono,
  onClose,
  onSuccess,
}: ModalEditarAbonoProps) {
  const m = useModalEditarAbono({ abonoInicial: abono, onSuccess, onClose })
  const confirmando = m.fase === 'confirmar'

  if (m.exito) {
    return (
      <Dialog open={isOpen} onOpenChange={open => !open && m.handleClose()}>
        <DialogContent className={styles.dialogoResultado}>
          <div className='px-5 pb-5 pt-5'>
            <span className='flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 text-white'>
              <Check aria-hidden className='h-6 w-6' strokeWidth={2.5} />
            </span>
            <DialogTitle className='mt-3 font-[family-name:var(--font-jakarta)] text-lg font-bold text-slate-900 dark:text-white'>
              Abono actualizado
            </DialogTitle>
            <DialogDescription className='mt-1 text-sm text-slate-600 dark:text-slate-400'>
              Los cambios se guardaron correctamente.
            </DialogDescription>
          </div>
          <div className={styles.pie}>
            <BotonPrincipal variante='marca' onClick={m.handleClose}>
              Listo
            </BotonPrincipal>
          </div>
        </DialogContent>
      </Dialog>
    )
  }

  const conReferencia =
    m.metodoPago === 'Transferencia' || m.metodoPago === 'Cheque'

  return (
    <Dialog open={isOpen} onOpenChange={open => !open && m.handleClose()}>
      <DialogContent className={styles.dialogo}>
        <DialogTitle className='sr-only'>Editar abono</DialogTitle>
        <DialogDescription className='sr-only'>
          Formulario para editar los datos de un abono existente.
        </DialogDescription>

        <CabeceraModalAbono
          icon={Pencil}
          titulo={confirmando ? 'Confirmar cambios' : 'Editar abono'}
          subtitulo={`${abono.fuente_tipo ?? 'Fuente de pago'} · solo administradores`}
        />

        <AnimatePresence mode='wait' initial={false}>
          <motion.div
            key={m.fase}
            initial={{ opacity: 0, x: confirmando ? 24 : -24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: confirmando ? 24 : -24 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className={styles.cuerpo}
          >
            {confirmando ? (
              <ConfirmarCambios
                diff={m.diff}
                motivo={m.motivo}
                onMotivoChange={m.setMotivo}
                error={m.error}
              />
            ) : (
              <>
                <div>
                  <label htmlFor='monto-edicion-abono' className={styles.label}>
                    Monto del abono{' '}
                    <span className={styles.obligatorio}>*</span>
                  </label>
                  <InputMonto
                    id='monto-edicion-abono'
                    valor={m.monto}
                    onChange={m.setMonto}
                  />
                </div>

                <MetodosPago
                  modo='abono'
                  metodosDisponibles={m.metodosDisponibles}
                  metodoPago={m.metodoPago}
                  onMetodoChange={m.setMetodoPago}
                />

                <div className='grid gap-4 sm:grid-cols-2'>
                  <div className={conReferencia ? undefined : 'sm:col-span-2'}>
                    <label
                      htmlFor='fecha-edicion-abono'
                      className={styles.label}
                    >
                      Fecha del abono{' '}
                      <span className={styles.obligatorio}>*</span>
                    </label>
                    <input
                      type='date'
                      id='fecha-edicion-abono'
                      value={m.fechaAbono}
                      max={getTodayDateString()}
                      onChange={e => m.setFechaAbono(e.target.value)}
                      className={styles.input}
                    />
                  </div>

                  {conReferencia ? (
                    <div>
                      <label
                        htmlFor='referencia-edicion-abono'
                        className={styles.label}
                      >
                        {m.metodoPago === 'Transferencia'
                          ? 'N.º de transferencia'
                          : 'N.º de cheque'}
                        <span className={styles.opcional}>(opcional)</span>
                      </label>
                      <input
                        type='text'
                        id='referencia-edicion-abono'
                        value={m.referencia}
                        onChange={e => m.setReferencia(e.target.value)}
                        placeholder={
                          m.metodoPago === 'Transferencia'
                            ? 'Ej: TRF-001234'
                            : 'Ej: 0001234'
                        }
                        className={styles.input}
                      />
                    </div>
                  ) : null}
                </div>

                <ComprobanteEdicion
                  comprobanteUrl={abono.comprobante_url}
                  nuevo={m.nuevoComprobante}
                  onNuevoChange={m.setNuevoComprobante}
                  eliminar={m.eliminarComprobante}
                  onEliminarChange={m.setEliminarComprobante}
                />

                <div>
                  <label htmlFor='notas-edicion-abono' className={styles.label}>
                    Observaciones{' '}
                    <span className={styles.opcional}>(opcional)</span>
                  </label>
                  <textarea
                    id='notas-edicion-abono'
                    value={m.notas}
                    onChange={e => m.setNotas(e.target.value)}
                    rows={2}
                    placeholder='Notas adicionales sobre este pago…'
                    className={`${styles.input} resize-none`}
                  />
                </div>
              </>
            )}
          </motion.div>
        </AnimatePresence>

        <div className={styles.pie}>
          {confirmando ? (
            <>
              <BotonSecundario
                icon={ArrowLeft}
                onClick={m.volverAEditar}
                disabled={m.isSubmitting}
              >
                Volver
              </BotonSecundario>
              <BotonPrincipal
                variante='marca'
                icon={m.isSubmitting ? Loader2 : Check}
                cargando={m.isSubmitting}
                disabled={!m.puedeConfirmar}
                onClick={m.handleSubmit}
              >
                {!m.isSubmitting
                  ? 'Guardar cambios'
                  : m.subiendoComprobante
                    ? 'Subiendo…'
                    : 'Guardando…'}
              </BotonPrincipal>
            </>
          ) : (
            <>
              <BotonSecundario onClick={m.handleClose}>
                Cancelar
              </BotonSecundario>
              <BotonPrincipal
                variante='marca'
                icon={ArrowRight}
                disabled={!m.puedeRevisar}
                onClick={m.irAConfirmar}
              >
                Revisar cambios
              </BotonPrincipal>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
