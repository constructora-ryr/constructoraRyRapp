/**
 * CreditoConstructoraForm
 *
 * Formulario para configurar un crÃ©dito interno con la constructora.
 * Muestra tabla de amortizaciÃ³n en tiempo real con interÃ©s simple.
 *
 * Design: self-managed local state. Calls onActualizar when the calculation is valid.
 *
 * IntegraciÃ³n en configurar-fuentes-pago.tsx:
 *   <CreditoConstructoraForm
 *     parametrosIniciales={fuente.parametrosCredito}
 *     onActualizar={(campo, valor) => actualizarFuente(index, campo, valor)}
 *   />
 *
 * âš ï¸ INVARIANTE CRÃTICO:
 *   fuente.monto_aprobado      = calculo.montoTotal   (total con intereses)
 *   fuente.capital_para_cierre = params.capital       (solo capital, para cierre financiero)
 */

'use client'

import { useEffect, useMemo, useRef, useState } from 'react'

import { ChevronDown, ChevronUp, Info } from 'lucide-react'

import { cn } from '@/lib/utils'
import { formatDateCompact, getTodayDateString } from '@/lib/utils/date.utils'
import type {
  ParametrosCredito,
  ResumenCredito,
} from '@/modules/fuentes-pago/types'
import { calcularTablaAmortizacion } from '@/modules/fuentes-pago/utils/calculos-credito'
import {
  AVISO,
  BOTONES,
  CAMPO,
  OPCION,
} from '@/shared/components/accordion-wizard/accordion-wizard.styles'

interface CreditoConstructoraFormProps {
  parametrosIniciales?: ParametrosCredito | null
  onActualizar: (
    campo: 'monto_aprobado' | 'capital_para_cierre' | 'parametrosCredito',
    valor: unknown
  ) => void
}

// Cuotas predefinidas para selector rápido
const OPCIONES_CUOTAS = [6, 12, 18, 24, 36, 48, 60]

// Formatea número como moneda colombiana
function formatearMoneda(n: number): string {
  return n > 0 ? n.toLocaleString('es-CO') : ''
}

export function CreditoConstructoraForm({
  parametrosIniciales,
  onActualizar,
}: CreditoConstructoraFormProps) {
  // ── Estado local ──────────────────────────────────────────────────────────
  const [capitalStr, setCapitalStr] = useState<string>(
    parametrosIniciales?.capital
      ? formatearMoneda(parametrosIniciales.capital)
      : ''
  )
  const [tasa, setTasa] = useState<string>(
    parametrosIniciales?.tasaMensual
      ? String(parametrosIniciales.tasaMensual)
      : ''
  )
  const [tasaMora, setTasaMora] = useState<string>(
    parametrosIniciales?.tasaMoraDiaria
      ? String(parametrosIniciales.tasaMoraDiaria * 100)
      : '0.1'
  )
  const [cuotas, setCuotas] = useState<number>(
    parametrosIniciales?.numCuotas ?? 12
  )
  const [fechaStr, setFechaStr] = useState<string>(
    parametrosIniciales?.fechaInicio
      ? parametrosIniciales.fechaInicio instanceof Date
        ? parametrosIniciales.fechaInicio.toISOString().split('T')[0]
        : String(parametrosIniciales.fechaInicio)
      : getTodayDateString()
  )
  const [mostrarTabla, setMostrarTabla] = useState(false)

  // ── Derivados ─────────────────────────────────────────────────────────────
  const capital = useMemo(() => {
    const clean = capitalStr.replace(/\./g, '').replace(/,/g, '')
    return Number(clean) || 0
  }, [capitalStr])

  const tasaNum = useMemo(() => parseFloat(tasa) || 0, [tasa])

  const calculo = useMemo<ResumenCredito | null>(() => {
    if (capital <= 0) return null
    if (tasaNum <= 0 || tasaNum > 10) return null
    if (cuotas < 1 || cuotas > 360) return null
    if (!fechaStr) return null
    try {
      const fecha = new Date(fechaStr + 'T12:00:00')
      if (isNaN(fecha.getTime())) return null
      return calcularTablaAmortizacion({
        capital,
        tasaMensual: tasaNum,
        numCuotas: cuotas,
        fechaInicio: fecha,
      })
    } catch {
      return null
    }
  }, [capital, tasaNum, cuotas, fechaStr])

  // ── Sincronización automática con el formulario padre ────────────────────
  const onActualizarLatest = useRef(onActualizar)
  onActualizarLatest.current = onActualizar
  useEffect(() => {
    if (!calculo) return
    const tasaMoraNum = Math.max(
      0,
      Math.min(0.05, parseFloat(tasaMora) / 100 || 0.001)
    )
    const params: ParametrosCredito = {
      capital,
      tasaMensual: tasaNum,
      numCuotas: cuotas,
      fechaInicio: new Date(fechaStr + 'T12:00:00'),
      tasaMoraDiaria: tasaMoraNum,
    }
    onActualizarLatest.current('monto_aprobado', calculo.montoTotal)
    onActualizarLatest.current('capital_para_cierre', capital)
    onActualizarLatest.current('parametrosCredito', params)
  }, [calculo, tasaMora, capital, cuotas, fechaStr, tasaNum])

  // ── Handlers ─────────────────────────────────────────────────────────────
  const handleCapitalChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const clean = e.target.value.replace(/[^0-9]/g, '')
    const num = Number(clean)
    setCapitalStr(num > 0 ? num.toLocaleString('es-CO') : '')
  }

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className='space-y-4'>
      {/* ── Inputs ────────────────────────────────────────────────────────── */}
      <div className='space-y-4'>
        {/* Monto a financiar — fila completa */}
        <div>
          <label className={CAMPO.etiqueta}>
            Monto a financiar
            <span className={CAMPO.obligatorio}>*</span>
          </label>
          <div className='relative'>
            <span className='absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-600 dark:text-slate-400'>
              $
            </span>
            <input
              type='text'
              inputMode='numeric'
              value={capitalStr}
              onChange={handleCapitalChange}
              placeholder='0'
              className={cn(CAMPO.control, 'pl-7 tabular-nums')}
            />
          </div>
        </div>

        {/* Tasa mensual + Mora diaria */}
        <div className='grid grid-cols-1 gap-4 min-[400px]:grid-cols-2'>
          {/* Tasa mensual */}
          <div>
            <label className={CAMPO.etiqueta}>
              Tasa mensual (%) <span className={CAMPO.obligatorio}>*</span>
            </label>
            <input
              type='number'
              step='0.01'
              min='0.01'
              max='10'
              value={tasa}
              onChange={e => setTasa(e.target.value)}
              placeholder='1.5'
              className={CAMPO.control}
            />
          </div>

          {/* Tasa de mora diaria */}
          <div>
            <label className={CAMPO.etiqueta}>
              Mora diaria (%){' '}
              <span className={CAMPO.opcional}>por defecto 0,1</span>
            </label>
            <input
              type='number'
              step='0.01'
              min='0'
              max='5'
              value={tasaMora}
              onChange={e => setTasaMora(e.target.value)}
              placeholder='0.1'
              className={CAMPO.control}
            />
          </div>
        </div>

        {/* Fecha inicio + N° de cuotas */}
        <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
          {/* Fecha inicio */}
          <div>
            <label className={CAMPO.etiqueta}>
              Fecha de inicio <span className={CAMPO.obligatorio}>*</span>
            </label>
            <input
              type='date'
              value={fechaStr}
              onChange={e => setFechaStr(e.target.value)}
              className={CAMPO.control}
            />
          </div>

          {/* Número cuotas */}
          <div>
            <label className={CAMPO.etiqueta}>
              N° de cuotas <span className={CAMPO.obligatorio}>*</span>
            </label>
            <div className='flex flex-wrap gap-1.5'>
              {OPCIONES_CUOTAS.map(n => (
                <button
                  key={n}
                  type='button'
                  onClick={() => setCuotas(n)}
                  className={cn(
                    'min-h-10 min-w-10 rounded-lg px-2 text-sm font-medium tabular-nums',
                    OPCION.base,
                    cuotas === n ? OPCION.elegida : OPCION.libre
                  )}
                  aria-pressed={cuotas === n}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Vista previa de amortización ───────────────────────────────────── */}
      {calculo ? (
        <div className='space-y-3'>
          <dl className='space-y-1.5 rounded-lg bg-slate-100 px-4 py-3 text-sm dark:bg-slate-700/50'>
            {[
              ['A financiar', calculo.capital],
              ['Intereses', calculo.interesTotal],
              ['Total con intereses', calculo.montoTotal],
            ].map(([etiqueta, valor]) => (
              <div
                key={etiqueta}
                className='flex items-baseline justify-between gap-3'
              >
                <dt className='text-slate-700 dark:text-slate-300'>
                  {etiqueta}
                </dt>
                <dd className='whitespace-nowrap font-medium tabular-nums text-slate-900 dark:text-white'>
                  ${valor.toLocaleString('es-CO')}
                </dd>
              </div>
            ))}
            <div className='flex items-baseline justify-between gap-3 border-t border-slate-300 pt-2 dark:border-slate-600'>
              <dt className='font-semibold text-slate-900 dark:text-white'>
                Cuota mensual estimada
              </dt>
              <dd className='whitespace-nowrap font-[family-name:var(--font-jakarta)] text-lg font-bold tabular-nums tracking-tight text-slate-900 dark:text-white'>
                ${calculo.valorCuotaMensual.toLocaleString('es-CO')}
              </dd>
            </div>
          </dl>

          <p className='flex items-start gap-2 text-[13px] leading-snug text-slate-600 dark:text-slate-400'>
            <Info className='mt-px h-4 w-4 flex-shrink-0' aria-hidden />
            Para cubrir el total cuenta solo el capital ($
            {calculo.capital.toLocaleString('es-CO')}); los intereses no se
            registran como deuda del cliente.
          </p>

          {/* Tabla de amortización colapsable */}
          <button
            type='button'
            onClick={() => setMostrarTabla(v => !v)}
            className={cn(BOTONES.secundario, 'w-full justify-between px-3')}
          >
            <span>
              Ver tabla de amortización ({calculo.cuotas.length} cuotas)
            </span>
            {mostrarTabla ? (
              <ChevronUp className='h-3.5 w-3.5' />
            ) : (
              <ChevronDown className='h-3.5 w-3.5' />
            )}
          </button>

          {mostrarTabla && (
            <div className='max-h-52 overflow-auto rounded-lg border border-slate-200 dark:border-slate-700'>
              <table className='w-full text-[13px]'>
                <thead className='sticky top-0 bg-slate-50 dark:bg-slate-800'>
                  <tr>
                    <th className='px-3 py-2 text-left text-slate-600 dark:text-slate-400'>
                      N°
                    </th>
                    <th className='px-3 py-2 text-left text-slate-600 dark:text-slate-400'>
                      Vencimiento
                    </th>
                    <th className='px-3 py-2 text-right text-slate-600 dark:text-slate-400'>
                      Cuota
                    </th>
                    <th className='px-3 py-2 text-right text-slate-600 dark:text-slate-400'>
                      Capital
                    </th>
                    <th className='px-3 py-2 text-right text-slate-600 dark:text-slate-400'>
                      Interés
                    </th>
                  </tr>
                </thead>
                <tbody className='divide-y divide-slate-100 bg-white dark:divide-slate-700 dark:bg-slate-900'>
                  {calculo.cuotas.map(c => (
                    <tr key={c.numero}>
                      <td className='px-3 py-1.5 text-slate-700 dark:text-slate-300'>
                        {c.numero}
                      </td>
                      <td className='px-3 py-1.5 text-slate-600 dark:text-slate-400'>
                        {formatDateCompact(c.fechaVencimiento.toISOString())}
                      </td>
                      <td className='px-3 py-1.5 text-right font-medium text-slate-900 dark:text-white'>
                        ${c.valorCuota.toLocaleString('es-CO')}
                      </td>
                      <td className='px-3 py-1.5 text-right text-slate-700 dark:text-slate-300'>
                        ${c.capitalPorCuota.toLocaleString('es-CO')}
                      </td>
                      <td className='px-3 py-1.5 text-right text-slate-700 dark:text-slate-300'>
                        ${c.interesPorCuota.toLocaleString('es-CO')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <p className={AVISO.gris}>
          <Info className='mt-px h-4 w-4 flex-shrink-0' aria-hidden />
          Escribe el monto, la tasa y las cuotas para ver el valor de la cuota.
        </p>
      )}
    </div>
  )
}
