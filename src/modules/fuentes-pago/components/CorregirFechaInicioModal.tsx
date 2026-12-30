'use client'

import { useMemo, useState } from 'react'

import { CalendarClock, X } from 'lucide-react'
import { createPortal } from 'react-dom'

import { formatDateCompact } from '@/lib/utils/date.utils'
import type {
  CreditoConstructora,
  PeriodoCredito,
} from '@/modules/fuentes-pago/types'
import {
  fechaCuotaParaBD,
  sumarMeses,
} from '@/modules/fuentes-pago/utils/calculos-credito'

interface CorregirFechaInicioModalProps {
  creditoActual: CreditoConstructora
  periodos: PeriodoCredito[]
  procesando: boolean
  onConfirmar: (nuevaFechaInicio: Date) => Promise<void>
  onCerrar: () => void
}

export function CorregirFechaInicioModal({
  creditoActual,
  periodos,
  procesando,
  onConfirmar,
  onCerrar,
}: CorregirFechaInicioModalProps) {
  const fechaOriginalStr = creditoActual.fecha_inicio.slice(0, 10)
  const [fechaStr, setFechaStr] = useState(fechaOriginalStr)

  const fechaValida = !!fechaStr
  const cuotas = useMemo(() => {
    const inicio = new Date((fechaStr || fechaOriginalStr) + 'T12:00:00')
    return periodos.map(p => {
      const actual = p.fecha_vencimiento.slice(0, 10)
      const nueva = fechaCuotaParaBD(sumarMeses(inicio, p.numero_cuota))
      return {
        numero: p.numero_cuota,
        actual,
        nueva,
        cambia: nueva !== actual,
        valorCuota: p.valor_cuota,
      }
    })
  }, [fechaOriginalStr, fechaStr, periodos])

  // Con la misma fecha de inicio también puede haber cambios: los planes
  // antiguos que empezaban un 29, 30 o 31 se saltaban meses
  const cambian = cuotas.filter(c => c.cambia).length
  const sinCambio =
    !fechaValida || (cambian === 0 && fechaStr === fechaOriginalStr)

  const handleConfirmar = async () => {
    if (sinCambio) return
    await onConfirmar(new Date(fechaStr + 'T12:00:00'))
  }

  return createPortal(
    <>
      <div
        className='fixed inset-0 z-[9999] bg-black/60'
        onClick={onCerrar}
        aria-hidden='true'
      />

      <div
        role='dialog'
        aria-modal='true'
        aria-labelledby='modal-corregir-fecha-title'
        className='fixed inset-x-0 bottom-0 z-[9999] mx-auto max-w-lg sm:inset-0 sm:flex sm:items-center sm:justify-center'
      >
        <div className='w-full rounded-t-2xl bg-white shadow-2xl dark:bg-slate-900 sm:rounded-2xl'>
          {/* Header */}
          <div className='flex items-center justify-between rounded-t-2xl bg-gradient-to-br from-[#d42f2f] via-[#c62828] to-[#8e1620] px-5 py-4 sm:rounded-t-2xl'>
            <div className='flex items-center gap-2 text-white'>
              <CalendarClock className='h-5 w-5' />
              <h2
                id='modal-corregir-fecha-title'
                className='text-base font-bold'
              >
                Corregir Fecha de Inicio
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
            {/* Info */}
            <div className='rounded-xl bg-amber-50 p-3 text-xs text-amber-800 dark:bg-amber-900/20 dark:text-amber-300'>
              Vuelve a calcular el vencimiento de todas las cuotas desde la
              fecha de inicio, sin cambiar los montos. Puede cambiar los días de
              atraso y la mora: úsalo solo para corregir errores.
            </div>

            {/* Fechas */}
            <div className='grid grid-cols-2 gap-3'>
              <div>
                <p className='mb-1 text-xs font-medium text-slate-500 dark:text-slate-400'>
                  Fecha actual
                </p>
                <p className='text-sm font-semibold text-slate-900 dark:text-white'>
                  {formatDateCompact(fechaOriginalStr)}
                </p>
              </div>
              <div>
                <label className='mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300'>
                  Nueva fecha de inicio
                </label>
                <input
                  type='date'
                  value={fechaStr}
                  onChange={e => setFechaStr(e.target.value)}
                  className='w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-900 transition-all focus:border-[#c62828] focus:outline-none focus:ring-2 focus:ring-[#c62828]/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white'
                />
              </div>
            </div>

            {cambian > 0 && (
              <p className='rounded-lg bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 dark:bg-slate-700/40 dark:text-slate-200'>
                {cambian === 1
                  ? 'Cambia la fecha de 1 cuota'
                  : `Cambian las fechas de ${cambian} cuotas`}{' '}
                de {cuotas.length}
              </p>
            )}

            {/* Preview cuotas */}
            <div className='max-h-52 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-700'>
              <table className='w-full text-xs'>
                <thead className='sticky top-0 bg-slate-50 dark:bg-slate-800'>
                  <tr>
                    <th className='px-3 py-2 text-left font-medium text-slate-500 dark:text-slate-400'>
                      N°
                    </th>
                    <th className='px-3 py-2 text-left font-medium text-slate-500 dark:text-slate-400'>
                      Fecha actual
                    </th>
                    <th className='px-3 py-2 text-left font-medium text-slate-500 dark:text-slate-400'>
                      Nueva fecha
                    </th>
                    <th className='px-3 py-2 text-right font-medium text-slate-500 dark:text-slate-400'>
                      Valor
                    </th>
                  </tr>
                </thead>
                <tbody className='divide-y divide-slate-100 dark:divide-slate-800'>
                  {cuotas.map(c => (
                    <tr key={c.numero} className='bg-white dark:bg-slate-900'>
                      <td className='px-3 py-1.5 font-medium text-slate-700 dark:text-slate-300'>
                        {c.numero}
                      </td>
                      <td
                        className={`px-3 py-1.5 text-slate-500 dark:text-slate-400 ${c.cambia ? 'line-through' : ''}`}
                      >
                        {formatDateCompact(c.actual)}
                      </td>
                      <td
                        className={`px-3 py-1.5 font-medium ${
                          c.cambia
                            ? 'text-amber-700 dark:text-amber-300'
                            : 'text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {formatDateCompact(c.nueva)}
                      </td>
                      <td className='px-3 py-1.5 text-right text-slate-700 dark:text-slate-300'>
                        ${c.valorCuota.toLocaleString('es-CO')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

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
                disabled={procesando || sinCambio}
                className='flex-1 rounded-xl bg-[#c62828] py-2.5 text-sm font-semibold text-white shadow-lg transition-all hover:bg-[#a81f22] disabled:opacity-50'
              >
                {procesando ? 'Aplicando...' : 'Corregir fechas'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>,
    document.body
  )
}
