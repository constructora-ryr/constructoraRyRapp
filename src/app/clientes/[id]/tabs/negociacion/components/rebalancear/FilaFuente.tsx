'use client'

import { useEffect, useState } from 'react'

import { AlertTriangle, CheckCircle2, Lock, Minus, Plus } from 'lucide-react'

import { EntidadCombobox } from '@/modules/clientes/components/fuente-pago-card/EntidadCombobox'
import { useTiposFuentePagoConfig } from '@/modules/fuentes-pago/hooks'
import { getFuenteColorClasses } from '@/shared/constants/fuentes-pago.constants'
import { formatCurrency } from '@/shared/utils/format'
import type { RestriccionesFuente } from '@/shared/utils/reglas-cierre-financiero'

import type { AjusteLocal } from '../../hooks'

import { formatMontoInput } from './helpers'

interface FilaFuenteProps {
  ajuste: AjusteLocal
  restricciones: RestriccionesFuente
  onChange: (id: string, monto: number) => void
  onCambioEntidad: (id: string, entidad: string) => void
  onToggleEliminar: (id: string) => void
  requiereEntidad: boolean
  entidades: string[]
  hasMontoError?: boolean
  hasEntidadError?: boolean
}

export function FilaFuente({
  ajuste,
  restricciones,
  onChange,
  onCambioEntidad,
  onToggleEliminar,
  requiereEntidad,
  entidades,
  hasMontoError = false,
  hasEntidadError = false,
}: FilaFuenteProps) {
  const { getTipoConfig } = useTiposFuentePagoConfig()
  const color = getFuenteColorClasses(getTipoConfig(ajuste.tipo).color)
  const [inputValue, setInputValue] = useState(
    formatMontoInput(ajuste.montoEditable)
  )
  const mostrarEntidad = requiereEntidad

  useEffect(() => {
    setInputValue(formatMontoInput(ajuste.montoEditable))
  }, [ajuste.montoEditable])

  const handleChange = (raw: string) => {
    const soloDigitos = raw.replace(/[^0-9]/g, '')
    const numero = soloDigitos ? parseInt(soloDigitos, 10) : 0
    setInputValue(soloDigitos ? numero.toLocaleString('es-CO') : '')
    onChange(ajuste.id, numero)
  }

  // ── Fuente completamente desembolsada y no editable → card compacta read-only ──
  if (
    restricciones.esCompletada &&
    !restricciones.puedeEditarMonto &&
    !ajuste.paraEliminar
  ) {
    return (
      <div className='flex overflow-hidden rounded-xl border border-slate-200/80 shadow-sm dark:border-slate-700/50'>
        <div className={`w-1 flex-shrink-0 ${color.barra}`} />
        <div className='flex flex-1 items-center gap-3 bg-white px-3 py-2.5 dark:bg-slate-800/60'>
          <div className='min-w-0 flex-1'>
            <div className='flex flex-wrap items-center gap-1.5'>
              <p className='text-sm font-semibold text-slate-900 dark:text-white'>
                {ajuste.tipo}
              </p>
              <span className='inline-flex items-center gap-1 rounded-full bg-emerald-100 px-1.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'>
                <CheckCircle2 className='h-2.5 w-2.5' />
                Completada
              </span>
            </div>
            {mostrarEntidad && ajuste.entidadEditable && (
              <p className='mt-0.5 text-xs text-slate-500 dark:text-slate-400'>
                {ajuste.entidadEditable}
              </p>
            )}
          </div>
          <p className='flex-shrink-0 text-sm font-bold tabular-nums text-slate-700 dark:text-slate-300'>
            {formatCurrency(ajuste.montoEditable)}
          </p>
          <div className='flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-700/50'>
            <Lock className='h-3.5 w-3.5 text-slate-400 dark:text-slate-500' />
          </div>
        </div>
      </div>
    )
  }

  const hasMessages =
    !ajuste.paraEliminar &&
    (restricciones.razonBloqueoMonto ||
      (restricciones.razonBloqueoEntidad && mostrarEntidad) ||
      restricciones.advertencias.length > 0 ||
      (hasMontoError && restricciones.puedeEditarMonto) ||
      (hasEntidadError && mostrarEntidad))

  return (
    <div
      className={`flex overflow-hidden rounded-xl border transition-all ${
        ajuste.paraEliminar
          ? 'border-dashed border-slate-300 dark:border-slate-600'
          : 'border-slate-200/80 shadow-sm dark:border-slate-700/50'
      }`}
    >
      {/* Accent de color lateral */}
      <div
        className={`w-1 flex-shrink-0 ${color.barra} ${ajuste.paraEliminar ? 'opacity-30' : ''}`}
      />

      {/* Contenido principal */}
      <div
        className={`flex-1 bg-white p-3 dark:bg-slate-800/60 ${ajuste.paraEliminar ? 'opacity-40' : ''}`}
      >
        {/* Fila principal: nombre + monto + botón */}
        <div className='flex items-center gap-2'>
          {/* Nombre de la fuente */}
          <p
            className={`flex-1 text-sm font-semibold leading-snug text-slate-900 dark:text-white ${
              ajuste.paraEliminar
                ? 'text-slate-400 line-through dark:text-slate-500'
                : ''
            }`}
          >
            {ajuste.tipo}
          </p>

          {/* Monto (solo cuando no está para eliminar) */}
          {!ajuste.paraEliminar && (
            <div className='flex flex-shrink-0 items-center gap-1'>
              <span className='text-xs font-medium text-slate-400 dark:text-slate-500'>
                $
              </span>
              <input
                type='text'
                inputMode='numeric'
                value={inputValue}
                onChange={e => handleChange(e.target.value)}
                disabled={!restricciones.puedeEditarMonto}
                className={`w-32 rounded-lg border px-2.5 py-1.5 text-right text-sm font-semibold tabular-nums focus:outline-none focus:ring-2 dark:text-white ${
                  hasMontoError && restricciones.puedeEditarMonto
                    ? 'border-red-400 bg-red-50 focus:border-red-500 focus:ring-red-500/20 dark:border-red-600 dark:bg-red-900/20'
                    : !restricciones.puedeEditarMonto
                      ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-500 dark:border-slate-600 dark:bg-slate-700/50 dark:text-slate-400'
                      : 'border-slate-200 bg-slate-50 text-slate-900 focus:border-[#c62828] focus:ring-[#c62828]/20 dark:border-slate-600 dark:bg-slate-700'
                }`}
                placeholder='0'
              />
            </div>
          )}

          {/* Entidad cuando está para eliminar */}
          {ajuste.paraEliminar && ajuste.entidad ? (
            <span className='truncate text-xs text-slate-400 dark:text-slate-500'>
              {ajuste.entidad}
            </span>
          ) : null}

          {/* Botón eliminar / restaurar */}
          <button
            type='button'
            onClick={() =>
              restricciones.puedeEliminar || ajuste.paraEliminar
                ? onToggleEliminar(ajuste.id)
                : undefined
            }
            title={
              ajuste.paraEliminar
                ? 'Restaurar fuente'
                : (restricciones.razonBloqueoEliminar ?? 'Quitar fuente')
            }
            disabled={!restricciones.puedeEliminar && !ajuste.paraEliminar}
            className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg transition-colors ${
              !restricciones.puedeEliminar && !ajuste.paraEliminar
                ? 'cursor-not-allowed bg-slate-100 text-slate-300 dark:bg-slate-800/30 dark:text-slate-600'
                : ajuste.paraEliminar
                  ? 'bg-emerald-100 text-emerald-600 hover:bg-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400'
                  : 'bg-red-100 text-red-500 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/50'
            }`}
          >
            {ajuste.paraEliminar ? (
              <Plus className='h-3.5 w-3.5' />
            ) : (
              <Minus className='h-3.5 w-3.5' />
            )}
          </button>
        </div>

        {/* Selector de entidad (cuando aplica) */}
        {!ajuste.paraEliminar && mostrarEntidad ? (
          <div className='mt-2'>
            {entidades.length > 0 ? (
              <EntidadCombobox
                opciones={entidades.map(e => ({ value: e, label: e }))}
                value={ajuste.entidadEditable}
                onChange={v => onCambioEntidad(ajuste.id, v)}
                disabled={!restricciones.puedeEditarEntidad}
                placeholder='Seleccionar entidad financiera...'
                error={hasEntidadError}
              />
            ) : (
              <input
                type='text'
                placeholder='Nombre de la entidad financiera'
                value={ajuste.entidadEditable}
                onChange={e => onCambioEntidad(ajuste.id, e.target.value)}
                disabled={!restricciones.puedeEditarEntidad}
                className={`w-full rounded-lg border px-2.5 py-1.5 text-xs text-slate-700 placeholder:text-slate-400 focus:border-[#c62828] focus:outline-none dark:border-slate-600 dark:bg-slate-700 dark:text-slate-300 dark:placeholder:text-slate-500 ${!restricciones.puedeEditarEntidad ? 'cursor-not-allowed opacity-60' : ''}`}
              />
            )}
          </div>
        ) : null}

        {/* Mensajes de error / bloqueo / advertencia */}
        {hasMessages ? (
          <div className='mt-2 space-y-1'>
            {hasMontoError && restricciones.puedeEditarMonto ? (
              <p className='flex items-start gap-1.5 rounded-lg bg-red-50 px-2.5 py-1.5 text-xs text-red-600 dark:bg-red-900/20 dark:text-red-400'>
                <AlertTriangle className='mt-0.5 h-3 w-3 flex-shrink-0' />
                El monto debe ser mayor a $0
              </p>
            ) : null}
            {hasEntidadError && mostrarEntidad ? (
              <p className='flex items-start gap-1.5 rounded-lg bg-red-50 px-2.5 py-1.5 text-xs text-red-600 dark:bg-red-900/20 dark:text-red-400'>
                <AlertTriangle className='mt-0.5 h-3 w-3 flex-shrink-0' />
                Selecciona una entidad financiera
              </p>
            ) : null}
            {restricciones.razonBloqueoMonto ? (
              <p className='flex items-start gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs text-amber-700 dark:bg-amber-900/20 dark:text-amber-400'>
                <Lock className='mt-0.5 h-3 w-3 flex-shrink-0' />
                <span>{restricciones.razonBloqueoMonto}</span>
              </p>
            ) : null}
            {restricciones.razonBloqueoEntidad && mostrarEntidad ? (
              <p className='flex items-start gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs text-amber-700 dark:bg-amber-900/20 dark:text-amber-400'>
                <Lock className='mt-0.5 h-3 w-3 flex-shrink-0' />
                <span>{restricciones.razonBloqueoEntidad}</span>
              </p>
            ) : null}
            {restricciones.advertencias.map(adv => (
              <p
                key={adv}
                className='flex items-start gap-1.5 rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700 dark:bg-slate-700/40 dark:text-slate-200'
              >
                <AlertTriangle className='mt-0.5 h-3 w-3 flex-shrink-0' />
                <span>{adv}</span>
              </p>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  )
}
