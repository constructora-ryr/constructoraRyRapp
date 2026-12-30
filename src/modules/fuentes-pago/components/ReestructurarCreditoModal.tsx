/**
 * ReestructurarCreditoModal
 *
 * Modal para reestructurar un crédito existente.
 * Calcula el capital pendiente automáticamente y muestra
 * la nueva cuota mensual estimada en tiempo real.
 */

'use client'

import { useMemo, useState } from 'react'

import {
  ArrowRightLeft,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  X,
} from 'lucide-react'
import { createPortal } from 'react-dom'

import { getTodayDateString } from '@/lib/utils/date.utils'
import type {
  CreditoConstructora,
  ParametrosReestructuracion,
} from '@/modules/fuentes-pago/types'
import { calcularTablaAmortizacion } from '@/modules/fuentes-pago/utils/calculos-credito'
import { FormSelect } from '@/shared/components/ui/form-select'

const MOTIVOS_REESTRUCTURACION = [
  'Dificultad económica del cliente',
  'Extensión del plazo acordada',
  'Cambio de condiciones pactadas',
  'Acuerdo de refinanciación',
  'Corrección de términos iniciales',
  'Otro',
] as const

interface ReestructurarCreditoModalProps {
  fuentePagoId: string
  creditoActual: CreditoConstructora
  capitalPendiente: number
  /** Lo que falta del plan vigente, con sus intereses */
  saldoConIntereses: number
  cuotasPendientes: number
  procesando: boolean
  onConfirmar: (params: ParametrosReestructuracion) => Promise<void>
  onCerrar: () => void
}

export function ReestructurarCreditoModal({
  fuentePagoId,
  creditoActual,
  capitalPendiente,
  saldoConIntereses,
  cuotasPendientes,
  procesando,
  onConfirmar,
  onCerrar,
}: ReestructurarCreditoModalProps) {
  const [nuevaTasa, setNuevaTasa] = useState(String(creditoActual.tasa_mensual))
  const [nuevasCuotas, setNuevasCuotas] = useState(String(cuotasPendientes))
  const [fechaStr, setFechaStr] = useState(getTodayDateString())
  const [motivo, setMotivo] = useState<string>(MOTIVOS_REESTRUCTURACION[0])
  const [notas, setNotas] = useState('')
  const [ajustarCapital, setAjustarCapital] = useState(false)
  // Campo 1: Nuevo capital total del crédito (referencia / auditoría)
  const [nuevoCapitalTotalStr, setNuevoCapitalTotalStr] = useState(
    creditoActual.capital.toLocaleString('es-CO')
  )
  // Campo 2: Saldo real a reestructurar (editable, no necesariamente proporcional)
  // El negocio usa interés simple: totalNuevo - pagosYaRealizados
  const [nuevoSaldoStr, setNuevoSaldoStr] = useState(
    capitalPendiente.toLocaleString('es-CO')
  )
  // Si el usuario editó el saldo manualmente
  const [saldoManual, setSaldoManual] = useState(false)

  const formatCOP = (raw: string) => {
    const digits = raw.replace(/\D/g, '')
    return digits ? parseInt(digits, 10).toLocaleString('es-CO') : ''
  }

  const parseStr = (str: string) =>
    parseInt(str.replace(/\./g, '').replace(/,/g, ''), 10) || 0

  const nuevoCapitalTotalNum = ajustarCapital
    ? Math.max(1, parseStr(nuevoCapitalTotalStr))
    : creditoActual.capital

  // Cuando cambia el capital total, recalcula el saldo proporcional
  // (solo si el usuario NO lo ha editado manualmente)
  const handleCapitalTotalChange = (raw: string) => {
    const formatted = formatCOP(raw)
    setNuevoCapitalTotalStr(formatted)
    if (!saldoManual) {
      const totalNum = Math.max(1, parseStr(formatted))
      const proporcional = Math.round(
        capitalPendiente * (totalNum / creditoActual.capital)
      )
      setNuevoSaldoStr(proporcional.toLocaleString('es-CO'))
    }
  }

  const handleSaldoChange = (raw: string) => {
    setSaldoManual(true)
    setNuevoSaldoStr(formatCOP(raw))
  }

  // capitalEfectivo: lo que realmente se usa para calcular cuotas
  const capitalEfectivo = ajustarCapital
    ? Math.max(1, parseStr(nuevoSaldoStr))
    : capitalPendiente

  const descuentoTotal = nuevoCapitalTotalNum - creditoActual.capital
  const ajusteEnSaldo = capitalEfectivo - capitalPendiente

  const preview = useMemo(() => {
    const t = parseFloat(nuevaTasa)
    const c = parseInt(nuevasCuotas, 10)
    if (
      !capitalEfectivo ||
      !t ||
      !c ||
      isNaN(t) ||
      isNaN(c) ||
      c <= 0 ||
      t <= 0
    )
      return null
    try {
      return calcularTablaAmortizacion({
        capital: capitalEfectivo,
        tasaMensual: t,
        numCuotas: c,
        fechaInicio: new Date(fechaStr + 'T12:00:00'),
      })
    } catch {
      return null
    }
  }, [capitalEfectivo, nuevaTasa, nuevasCuotas, fechaStr])

  const cuotaMensual = preview?.valorCuotaMensual ?? 0

  const handleConfirmar = async () => {
    const t = parseFloat(nuevaTasa)
    const c = parseInt(nuevasCuotas, 10)
    if (!t || !c || !fechaStr) return
    await onConfirmar({
      fuentePagoId,
      creditoId: creditoActual.id,
      capitalPendiente,
      nuevoCapitalTotal: ajustarCapital ? nuevoCapitalTotalNum : undefined,
      nuevoCapital: ajustarCapital ? capitalEfectivo : undefined,
      nuevaTasaMensual: t,
      nuevasNumCuotas: c,
      nuevaFechaInicio: new Date(fechaStr + 'T12:00:00'),
      motivo,
      notas: notas.trim() || undefined,
    })
  }

  return createPortal(
    <>
      {/* Backdrop */}
      <div
        className='fixed inset-0 z-[9999] bg-black/60'
        onClick={onCerrar}
        aria-hidden='true'
      />

      {/* Modal */}
      <div
        role='dialog'
        aria-modal='true'
        aria-labelledby='modal-reestructurar-title'
        className='fixed inset-x-0 bottom-0 z-[9999] mx-auto max-w-lg sm:inset-0 sm:flex sm:items-center sm:justify-center'
      >
        <div className='w-full rounded-t-2xl bg-white shadow-2xl dark:bg-slate-900 sm:rounded-2xl'>
          {/* Header */}
          <div className='flex items-center justify-between rounded-t-2xl bg-gradient-to-br from-[#d42f2f] via-[#c62828] to-[#8e1620] px-5 py-4'>
            <div className='flex items-center gap-2 text-white'>
              <ArrowRightLeft className='h-5 w-5' />
              <h2
                id='modal-reestructurar-title'
                className='text-base font-bold'
              >
                Reestructurar Crédito
              </h2>
            </div>
            <button
              onClick={onCerrar}
              disabled={procesando}
              aria-label='Cerrar'
              className='rounded-lg p-1.5 text-white/80 hover:bg-white/20 hover:text-white disabled:opacity-50'
            >
              <X className='h-4 w-4' />
            </button>
          </div>

          <div className='space-y-4 p-5'>
            {/* Info crédito actual */}
            <div className='rounded-xl bg-slate-50 p-4 dark:bg-slate-800'>
              <p className='mb-2 text-xs font-semibold text-slate-500 dark:text-slate-400'>
                Crédito actual
              </p>
              <div className='grid grid-cols-3 gap-3 text-sm'>
                <div>
                  <p className='text-xs text-slate-500 dark:text-slate-400'>
                    Capital original
                  </p>
                  <p className='font-medium text-slate-900 dark:text-white'>
                    ${creditoActual.capital.toLocaleString('es-CO')}
                  </p>
                </div>
                <div>
                  <p className='text-xs text-slate-500 dark:text-slate-400'>
                    Tasa mensual
                  </p>
                  <p className='font-medium text-slate-900 dark:text-white'>
                    {creditoActual.tasa_mensual}%
                  </p>
                </div>
                <div>
                  <p className='text-xs text-slate-500 dark:text-slate-400'>
                    Cuotas pend.
                  </p>
                  <p className='font-medium text-slate-700 dark:text-slate-200'>
                    {cuotasPendientes} de {creditoActual.num_cuotas}
                  </p>
                </div>
              </div>
              <div className='mt-2 border-t border-slate-200 pt-2 dark:border-slate-700'>
                <p className='text-xs text-slate-500 dark:text-slate-400'>
                  Capital pendiente:{' '}
                  <strong className='text-slate-900 dark:text-white'>
                    ${capitalPendiente.toLocaleString('es-CO')}
                  </strong>
                </p>
                <p className='mt-1 text-xs text-slate-500 dark:text-slate-400'>
                  Con los intereses del plan actual faltan $
                  {saldoConIntereses.toLocaleString('es-CO')}. Lo ya pagado se
                  repartió entre capital e interés en la proporción del crédito.
                </p>
              </div>
            </div>

            {/* Ajuste de capital (descuento / modificación) */}
            <div className='rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-700'>
              <button
                type='button'
                onClick={() => {
                  const next = !ajustarCapital
                  setAjustarCapital(next)
                  if (next) {
                    setNuevoCapitalTotalStr(
                      creditoActual.capital.toLocaleString('es-CO')
                    )
                    setNuevoSaldoStr(capitalPendiente.toLocaleString('es-CO'))
                    setSaldoManual(false)
                  }
                }}
                className='flex w-full items-center justify-between px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/50'
              >
                <span>Ajustar capital (descuento o corrección)</span>
                {ajustarCapital ? (
                  <ChevronUp className='h-4 w-4 text-slate-400' />
                ) : (
                  <ChevronDown className='h-4 w-4 text-slate-400' />
                )}
              </button>
              {ajustarCapital && (
                <div className='space-y-3 border-t border-slate-200 px-4 pb-4 pt-3 dark:border-slate-700'>
                  {/* Campo 1: Nuevo capital total (referencia auditoría) */}
                  <div>
                    <label className='mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300'>
                      Nuevo capital total del crédito ($)
                      <span className='ml-1 text-xs font-normal text-slate-400'>
                        (para auditoría)
                      </span>
                    </label>
                    <input
                      type='text'
                      inputMode='numeric'
                      value={nuevoCapitalTotalStr}
                      onChange={e => handleCapitalTotalChange(e.target.value)}
                      placeholder='Ej: 18.000.000'
                      className='w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 transition-all focus:border-[#c62828] focus:outline-none focus:ring-2 focus:ring-[#c62828]/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white'
                    />
                    {descuentoTotal !== 0 && (
                      <p
                        className={`mt-1 text-xs font-medium ${
                          descuentoTotal < 0
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {descuentoTotal < 0 ? '-' : '+'}$
                        {Math.abs(descuentoTotal).toLocaleString('es-CO')} vs
                        capital original
                      </p>
                    )}
                  </div>

                  {/* Campo 2: Saldo real a reestructurar (el que importa) */}
                  <div>
                    <label className='mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300'>
                      Saldo real a reestructurar ($)
                      <span className='ml-1 text-xs font-normal text-slate-400'>
                        (define las nuevas cuotas)
                      </span>
                    </label>
                    <input
                      type='text'
                      inputMode='numeric'
                      value={nuevoSaldoStr}
                      onChange={e => handleSaldoChange(e.target.value)}
                      placeholder='Ej: 2.826.670'
                      className='w-full rounded-lg border border-emerald-400 bg-white px-3 py-2 text-sm font-medium text-slate-900 transition-all focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-emerald-700 dark:bg-slate-800 dark:text-white'
                    />
                    {ajusteEnSaldo !== 0 && (
                      <p
                        className={`mt-1 text-xs font-medium ${
                          ajusteEnSaldo < 0
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {ajusteEnSaldo < 0 ? 'Reduce' : 'Aumenta'} el saldo en $
                        {Math.abs(ajusteEnSaldo).toLocaleString('es-CO')} vs
                        saldo actual
                      </p>
                    )}
                    {saldoManual && (
                      <button
                        type='button'
                        onClick={() => {
                          setSaldoManual(false)
                          const proporcional = Math.round(
                            capitalPendiente *
                              (nuevoCapitalTotalNum / creditoActual.capital)
                          )
                          setNuevoSaldoStr(proporcional.toLocaleString('es-CO'))
                        }}
                        className='mt-1 text-xs text-[#c62828] hover:text-[#c62828] dark:text-red-400'
                      >
                        Restaurar cálculo proporcional
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Nuevos parámetros */}
            <div className='grid grid-cols-2 gap-3'>
              <div>
                <label className='mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300'>
                  Nueva tasa mensual (%)
                </label>
                <input
                  type='number'
                  step='0.01'
                  min='0'
                  value={nuevaTasa}
                  onChange={e => setNuevaTasa(e.target.value)}
                  className='w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 transition-all focus:border-[#c62828] focus:outline-none focus:ring-2 focus:ring-[#c62828]/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white'
                />
              </div>
              <div>
                <label className='mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300'>
                  Nuevas cuotas
                </label>
                <input
                  type='number'
                  min='1'
                  step='1'
                  value={nuevasCuotas}
                  onChange={e => setNuevasCuotas(e.target.value)}
                  className='w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 transition-all focus:border-[#c62828] focus:outline-none focus:ring-2 focus:ring-[#c62828]/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white'
                />
              </div>
            </div>

            <div>
              <label className='mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300'>
                Nueva fecha de inicio
              </label>
              <input
                type='date'
                value={fechaStr}
                onChange={e => setFechaStr(e.target.value)}
                className='w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 transition-all focus:border-[#c62828] focus:outline-none focus:ring-2 focus:ring-[#c62828]/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white'
              />
            </div>

            <div>
              <label className='mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300'>
                Motivo de reestructuración
              </label>
              <FormSelect
                value={motivo}
                onChange={e => setMotivo(e.target.value)}
                className='w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 transition-all focus:border-[#c62828] focus:outline-none focus:ring-2 focus:ring-[#c62828]/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white'
              >
                {MOTIVOS_REESTRUCTURACION.map(m => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </FormSelect>
            </div>

            <div>
              <label className='mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300'>
                Notas adicionales (opcional)
              </label>
              <textarea
                value={notas}
                onChange={e => setNotas(e.target.value)}
                rows={2}
                placeholder='Ej: Acuerdo firmado el 15 de enero'
                className='w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 transition-all focus:border-[#c62828] focus:outline-none focus:ring-2 focus:ring-[#c62828]/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white'
              />
            </div>

            {/* Preview nueva cuota */}
            {preview ? (
              <div className='rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-700/40'>
                <div className='flex items-center justify-between'>
                  <span className='text-sm font-medium text-slate-700 dark:text-slate-300'>
                    Nueva cuota mensual:
                  </span>
                  <span className='text-xl font-bold text-slate-700 dark:text-slate-200'>
                    ${cuotaMensual.toLocaleString('es-CO')}
                  </span>
                </div>
                <p className='mt-1 text-xs text-slate-500 dark:text-slate-400'>
                  Saldo a reestructurar: $
                  {capitalEfectivo.toLocaleString('es-CO')} · {nuevasCuotas}{' '}
                  cuotas · {nuevaTasa}% mensual
                  {ajustarCapital && descuentoTotal !== 0 && (
                    <span
                      className={`ml-1 font-semibold ${
                        descuentoTotal < 0
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      · capital total {descuentoTotal < 0 ? '-' : '+'}$
                      {Math.abs(descuentoTotal).toLocaleString('es-CO')}
                    </span>
                  )}
                </p>
              </div>
            ) : (
              <div className='rounded-xl border-2 border-dashed border-slate-200 px-4 py-3 text-center dark:border-slate-700'>
                <RefreshCw className='mx-auto h-5 w-5 text-slate-400' />
                <p className='mt-1 text-xs text-slate-500 dark:text-slate-400'>
                  Completa los parámetros para ver la nueva cuota
                </p>
              </div>
            )}

            {/* Botones */}
            <div className='flex gap-3'>
              <button
                onClick={onCerrar}
                disabled={procesando}
                className='flex-1 rounded-xl border-2 border-slate-200 bg-white py-2.5 text-sm font-medium text-slate-700 transition-all hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirmar}
                disabled={procesando || !preview}
                className='flex-1 rounded-xl bg-[#c62828] py-2.5 text-sm font-semibold text-white shadow-lg transition-all hover:bg-[#a81f22] disabled:opacity-50'
              >
                {procesando ? 'Aplicando...' : 'Reestructurar'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>,
    document.body
  )
}
