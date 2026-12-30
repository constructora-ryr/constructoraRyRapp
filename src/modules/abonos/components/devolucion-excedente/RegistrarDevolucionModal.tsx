'use client'

/**
 * Registrar que ya se le devolvió dinero al cliente: el excedente de sus
 * fuentes o un pago de más. Muestra la cuenta de donde sale el monto (no se
 * escribe: lo define la BD). Misma familia que la modal de registrar un pago.
 */

import { useEffect, useRef } from 'react'

import {
  AlertCircle,
  ArrowDownToLine,
  ArrowRightLeft,
  Banknote,
  Check,
  CircleEllipsis,
  Eye,
  FileCheck,
  Loader2,
  type LucideIcon,
} from 'lucide-react'

import { formatDateCompact, getTodayDateString } from '@/lib/utils/date.utils'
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
import { TEMA_DOCUMENTOS } from '@/shared/documentos/config/documentos-tema'
import { cn } from '@/shared/utils/helpers'

import { type MetodoDevolucion } from '../../utils/devolucion-excedente'
import { CabeceraModalAbono } from '../modal-registro-pago/CabeceraModalAbono'
import { ComprobantePago } from '../modal-registro-pago/ComprobantePago'
import { modalAbonoStyles as s } from '../modal-registro-pago/ModalRegistroPago.styles'

import { useDevolucionExcedente } from './useDevolucionExcedente'

interface RegistrarDevolucionModalProps {
  negociacionId: string
  pagoExcedenteId?: string
  /** De dónde sale el monto: entra − debía */
  cuenta: {
    entra: { label: string; valor: number }
    debia: { label: string; valor: number }
  }
  nombreCliente: string
  casa?: string
  fechaMinima?: string
  /** Recién guardada: esta ventana se cierra y se abre el visor */
  onVerComprobante: (c: {
    ruta: string
    monto: number
    fecha: string
    metodo: string
  }) => void
  onClose: () => void
}

const METODOS: {
  valor: MetodoDevolucion
  label: string
  icon: LucideIcon
}[] = [
  {
    valor: 'Transferencia bancaria',
    label: 'Transferencia',
    icon: ArrowRightLeft,
  },
  { valor: 'Efectivo', label: 'Efectivo', icon: Banknote },
  { valor: 'Cheque', label: 'Cheque', icon: FileCheck },
  { valor: 'Otro', label: 'Otro', icon: CircleEllipsis },
]

const NUMERO: Record<
  Exclude<MetodoDevolucion, 'Efectivo'>,
  { label: string; ejemplo: string }
> = {
  'Transferencia bancaria': {
    label: 'N.º de transferencia',
    ejemplo: 'Ej: TRF-001234',
  },
  Cheque: { label: 'N.º de cheque', ejemplo: 'Ej: 0001234' },
  Otro: { label: 'N.º de comprobante', ejemplo: 'Ej: 001234' },
}

const TITULO = 'font-[family-name:var(--font-jakarta)] font-bold'

export function RegistrarDevolucionModal({
  negociacionId,
  pagoExcedenteId,
  cuenta,
  nombreCliente,
  casa,
  fechaMinima,
  onVerComprobante,
  onClose,
}: RegistrarDevolucionModalProps) {
  const monto = cuenta.entra.valor - cuenta.debia.valor
  const d = useDevolucionExcedente({
    negociacionId,
    pagoExcedenteId,
    monto,
    fechaMinima,
  })

  // En celular el error puede quedar fuera de la vista
  const cuerpoRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    cuerpoRef.current
      ?.querySelector('[role=alert]')
      ?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [d.errores])

  if (d.rutaGuardada !== null) {
    return (
      <Dialog open onOpenChange={abierta => !abierta && onClose()}>
        <DialogContent className={s.dialogoResultado}>
          <DialogTitle className='sr-only'>Devolución registrada</DialogTitle>
          <DialogDescription className='sr-only'>
            La devolución quedó guardada
          </DialogDescription>
          <div className='min-h-0 flex-1 overflow-y-auto px-5 pb-4 pt-5'>
            <span className='flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 text-white'>
              <Check aria-hidden className='h-6 w-6' strokeWidth={2.5} />
            </span>
            <h3
              className={cn(
                TITULO,
                'mt-3 text-base text-slate-900 dark:text-white'
              )}
            >
              Devolución registrada
            </h3>
            <p
              className={cn(
                TITULO,
                'text-[28px] tabular-nums leading-tight tracking-tight text-slate-900 dark:text-white'
              )}
            >
              {formatCOP(monto)}
            </p>
            <dl className='mt-3 divide-y divide-slate-200 border-t border-slate-200 text-sm dark:divide-slate-700/60 dark:border-slate-700/60'>
              <Fila etiqueta='Cliente' valor={nombreCliente} />
              <Fila etiqueta='Método' valor={d.metodo} />
              <Fila etiqueta='Fecha' valor={formatDateCompact(d.fecha)} />
            </dl>
            <p className={s.ayuda}>
              El comprobante quedó en los documentos del cliente.
            </p>
          </div>
          <div className={s.pie}>
            {d.rutaGuardada ? (
              <BotonSecundario
                icon={Eye}
                onClick={() => {
                  onVerComprobante({
                    ruta: d.rutaGuardada ?? '',
                    monto,
                    fecha: d.fecha,
                    metodo: d.metodo,
                  })
                  onClose()
                }}
              >
                Ver comprobante
              </BotonSecundario>
            ) : null}
            <BotonPrincipal variante='marca' onClick={onClose}>
              Listo
            </BotonPrincipal>
          </div>
        </DialogContent>
      </Dialog>
    )
  }

  const numero = d.metodo === 'Efectivo' ? null : NUMERO[d.metodo]

  return (
    <Dialog
      open
      onOpenChange={abierta => !abierta && !d.procesando && onClose()}
    >
      <DialogContent
        className={s.dialogo}
        // Un clic por fuera no debe borrar lo que ya se llenó
        onInteractOutside={e => e.preventDefault()}
      >
        <DialogTitle className='sr-only'>Registrar devolución</DialogTitle>
        <DialogDescription className='sr-only'>
          Formulario para registrar el dinero devuelto a {nombreCliente}
        </DialogDescription>

        <CabeceraModalAbono
          icon={ArrowDownToLine}
          titulo='Registrar devolución'
          subtitulo={[nombreCliente, casa].filter(Boolean).join(' · ')}
        />

        <div ref={cuerpoRef} className={s.cuerpo}>
          <section className='rounded-xl bg-slate-100 px-4 py-3.5 dark:bg-slate-800'>
            <p className='text-sm font-semibold text-slate-700 dark:text-slate-300'>
              Se le devuelve al cliente
            </p>
            <p
              className={cn(
                TITULO,
                'text-[28px] tabular-nums leading-tight tracking-tight text-slate-900 dark:text-white'
              )}
            >
              {formatCOP(monto)}
            </p>
            <dl className='mt-2 border-t border-slate-300 pt-1 text-[13px] dark:border-slate-600'>
              <Fila
                compacta
                etiqueta={cuenta.entra.label}
                valor={formatCOP(cuenta.entra.valor)}
              />
              <Fila
                compacta
                etiqueta={cuenta.debia.label}
                valor={`− ${formatCOP(cuenta.debia.valor)}`}
              />
            </dl>
          </section>

          <div>
            <p id='metodo-devolucion' className={s.label}>
              ¿Cómo se devolvió? <span className={s.obligatorio}>*</span>
            </p>
            <div
              role='radiogroup'
              aria-labelledby='metodo-devolucion'
              className='grid grid-cols-2 gap-2 sm:grid-cols-[1.35fr_1fr_1fr_0.8fr]'
            >
              {METODOS.map(({ valor, label, icon: Icono }) => (
                <button
                  key={valor}
                  type='button'
                  role='radio'
                  aria-checked={d.metodo === valor}
                  onClick={() => d.setMetodo(valor)}
                  className={cn(
                    'flex min-h-11 items-center justify-center gap-2 rounded-lg border px-1 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c62828] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 sm:min-h-10',
                    d.metodo === valor
                      ? TEMA_DOCUMENTOS.activo
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                  )}
                >
                  <Icono aria-hidden className='h-4 w-4 flex-shrink-0' />
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className='grid gap-4 sm:grid-cols-2'>
            <div>
              <label htmlFor='fecha-devolucion' className={s.label}>
                Fecha de la devolución <span className={s.obligatorio}>*</span>
              </label>
              <input
                type='date'
                id='fecha-devolucion'
                value={d.fecha}
                min={fechaMinima}
                max={getTodayDateString()}
                onChange={e => d.setFecha(e.target.value)}
                className={d.errores.fecha ? s.inputError : s.input}
              />
              {d.errores.fecha ? (
                <p className={s.error} role='alert'>
                  <AlertCircle className='mt-0.5 h-3.5 w-3.5 flex-shrink-0' />
                  {d.errores.fecha}
                </p>
              ) : (
                <p className={s.ayuda}>
                  Día en que se entregó el dinero, no el de hoy si fue antes.
                </p>
              )}
            </div>
            {numero ? (
              <div>
                <label htmlFor='numero-devolucion' className={s.label}>
                  {numero.label}
                  <span className={s.opcional}>(opcional)</span>
                </label>
                <input
                  type='text'
                  id='numero-devolucion'
                  value={d.numeroComprobante}
                  onChange={e => d.setNumeroComprobante(e.target.value)}
                  placeholder={numero.ejemplo}
                  className={s.input}
                />
              </div>
            ) : null}
          </div>

          <ComprobantePago
            titulo='Comprobante de la devolución'
            ayuda={
              d.metodo === 'Efectivo'
                ? 'Foto o PDF del recibo firmado por el cliente.'
                : 'Foto o PDF de la transferencia, el cheque o el recibo firmado.'
            }
            archivo={d.comprobante}
            onArchivoChange={d.setComprobante}
            error={d.errores.comprobante}
          />

          <div>
            <label htmlFor='notas-devolucion' className={s.label}>
              Observaciones <span className={s.opcional}>(opcional)</span>
            </label>
            <textarea
              id='notas-devolucion'
              value={d.notas}
              onChange={e => d.setNotas(e.target.value)}
              rows={2}
              placeholder='Ej: se consignó a la cuenta de un familiar autorizado…'
              className={`${s.input} resize-none`}
            />
          </div>

          {d.errores.envio ? (
            <div role='alert' className={s.avisoError}>
              <AlertCircle className='mt-0.5 h-4 w-4 flex-shrink-0' />
              <p>{d.errores.envio}</p>
            </div>
          ) : null}
        </div>

        <div className={s.pie}>
          <BotonSecundario onClick={onClose} disabled={d.procesando}>
            Cancelar
          </BotonSecundario>
          <BotonPrincipal
            variante='marca'
            icon={d.procesando ? Loader2 : Check}
            cargando={d.procesando}
            onClick={() => void d.confirmar()}
          >
            {d.procesando ? (
              'Guardando…'
            ) : (
              <span>
                Registrar<span className='max-sm:sr-only'> devolución</span>
              </span>
            )}
          </BotonPrincipal>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function Fila({
  etiqueta,
  valor,
  compacta,
}: {
  etiqueta: string
  valor: string
  compacta?: boolean
}) {
  return (
    <div
      className={cn(
        'flex items-baseline justify-between gap-4',
        compacta ? 'py-0.5' : 'py-2'
      )}
    >
      <dt className='text-slate-600 dark:text-slate-400'>{etiqueta}</dt>
      <dd className='text-right font-semibold tabular-nums text-slate-900 dark:text-white'>
        {valor}
      </dd>
    </div>
  )
}
