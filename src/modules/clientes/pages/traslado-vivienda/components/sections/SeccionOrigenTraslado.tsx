/**
 * SeccionOrigenTraslado — Paso 1
 *
 * Muestra resumen read-only de la negociación actual,
 * fuentes de pago con sus abonos, y campos de motivo/autorización.
 */

'use client'

import {
  AlertCircle,
  ArrowRightLeft,
  Banknote,
  Building2,
  CheckCircle2,
  DollarSign,
  Home,
  Lock,
} from 'lucide-react'

import { formatCurrency } from '@/lib/utils/format.utils'
import type { FuenteConAbonos } from '@/modules/clientes/services/traslado-vivienda.service'
import { Cargador } from '@/shared/components/carga'

import { styles as s } from '../../styles'

interface SeccionOrigenTrasladoProps {
  cargandoValidacion: boolean
  validacion: {
    valido: boolean
    errores: string[]
    fuentesConAbonos: FuenteConAbonos[]
    negociacionOrigen: Record<string, unknown> | null
  }
  fuentesObligatorias: FuenteConAbonos[]
  motivo: string
  setMotivo: (v: string) => void
  autorizadoPor: string
  setAutorizadoPor: (v: string) => void
  /** Error inline mostrado al intentar avanzar con el campo vacío/corto */
  errorMotivo?: string | null
  errorAutorizadoPor?: string | null
}

export function SeccionOrigenTraslado({
  cargandoValidacion,
  validacion,
  fuentesObligatorias,
  motivo,
  setMotivo,
  autorizadoPor,
  setAutorizadoPor,
  errorMotivo,
  errorAutorizadoPor,
}: SeccionOrigenTrasladoProps) {
  if (cargandoValidacion) {
    return (
      <Cargador
        modulo='clientes'
        tamano='sm'
        label='Validando negociación actual'
        className='py-8'
      />
    )
  }

  const neg = validacion.negociacionOrigen
  if (!neg) {
    return (
      <div className={s.alert.error}>
        <AlertCircle className={s.alert.icon} />
        <div className={s.alert.content}>
          <p className={s.alert.title}>Error</p>
          <p className={s.alert.message}>
            No se pudo cargar la negociación actual.
          </p>
          {validacion.errores.length > 0 ? (
            <ul className='mt-1 list-inside list-disc space-y-0.5'>
              {validacion.errores.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    )
  }

  const vivienda = neg.viviendas as Record<string, unknown> | undefined
  const manzana = vivienda?.manzanas as Record<string, unknown> | undefined
  const proyecto = manzana?.proyectos as Record<string, unknown> | undefined

  return (
    <div className='space-y-4'>
      {/* Errores de validación */}
      {!validacion.valido && validacion.errores.length > 0 ? (
        <div className={s.alert.error}>
          <AlertCircle className={s.alert.icon} />
          <div className={s.alert.content}>
            <p className={s.alert.title}>No se puede trasladar</p>
            <ul className='mt-1 list-inside list-disc space-y-0.5'>
              {validacion.errores.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}

      {/* Resumen de negociación actual */}
      <div className='rounded-lg bg-slate-100 p-4 dark:bg-slate-700/50'>
        <h3 className='mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white'>
          <Home
            className='h-4 w-4 text-slate-500 dark:text-slate-400'
            aria-hidden
          />
          Vivienda actual
        </h3>

        <div className='grid grid-cols-1 gap-3 min-[400px]:grid-cols-2'>
          <div className='space-y-0.5'>
            <p className='text-[13px] text-slate-600 dark:text-slate-400'>
              Vivienda
            </p>
            <p className='text-sm font-semibold text-slate-900 dark:text-white'>
              {manzana?.nombre as string} · Casa {vivienda?.numero as string}
            </p>
          </div>
          <div className='space-y-0.5'>
            <p className='text-[13px] text-slate-600 dark:text-slate-400'>
              Proyecto
            </p>
            <p className='text-sm font-semibold text-slate-900 dark:text-white'>
              {proyecto?.nombre as string}
            </p>
          </div>
          <div className='space-y-0.5'>
            <p className='text-[13px] text-slate-600 dark:text-slate-400'>
              Valor negociado
            </p>
            <p className='text-sm font-semibold text-slate-900 dark:text-white'>
              {formatCurrency((neg.valor_total_pagar as number) ?? 0)}
            </p>
          </div>
          <div className='space-y-0.5'>
            <p className='text-[13px] text-slate-600 dark:text-slate-400'>
              Total abonado
            </p>
            <p className='text-sm font-semibold text-slate-900 dark:text-white'>
              {formatCurrency((neg.total_abonado as number) ?? 0)}
            </p>
          </div>
        </div>
      </div>

      {/* Fuentes activas */}
      <div className='space-y-2'>
        <h3 className='flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white'>
          <Banknote
            className='h-4 w-4 text-slate-500 dark:text-slate-400'
            aria-hidden
          />
          Fuentes de pago actuales
        </h3>

        {validacion.fuentesConAbonos.map(fuente => {
          const tieneAbonos = fuente.monto_recibido > 0
          const esObligatoria = fuentesObligatorias.some(
            f => f.id === fuente.id
          )

          return (
            <div
              key={fuente.id}
              className='rounded-lg p-3 ring-1 ring-slate-200 dark:ring-slate-700'
            >
              <div className='flex items-start justify-between gap-3'>
                <div className='flex min-w-0 flex-wrap items-center gap-x-2'>
                  {fuente.es_externa ? (
                    <Building2 className='h-4 w-4 text-slate-500' />
                  ) : (
                    <DollarSign className='h-4 w-4 text-slate-500' />
                  )}
                  <span className='text-sm font-semibold text-slate-900 dark:text-white'>
                    {fuente.tipo}
                  </span>
                  {fuente.entidad ? (
                    <span className='text-[13px] text-slate-600 dark:text-slate-400'>
                      ({fuente.entidad})
                    </span>
                  ) : null}
                </div>
                <span className='text-sm font-semibold text-slate-900 dark:text-white'>
                  {formatCurrency(fuente.monto_aprobado)}
                </span>
              </div>

              {tieneAbonos ? (
                <div className='mt-2 flex items-center gap-3 text-[13px]'>
                  <span className='text-slate-600 dark:text-slate-400'>
                    Recibido: {formatCurrency(fuente.monto_recibido)} (
                    {fuente.abonos_count} abonos)
                  </span>
                </div>
              ) : null}

              {/* Badge de estado */}
              <div className='mt-2'>
                {fuente.bloquea_traslado ? (
                  <span className='inline-flex items-start gap-1.5 text-[13px] font-medium leading-snug text-red-700 dark:text-red-400'>
                    <Lock className='mt-0.5 h-3.5 w-3.5 flex-shrink-0' />
                    Bloquea traslado (desembolso externo)
                  </span>
                ) : esObligatoria ? (
                  <span className='inline-flex items-start gap-1.5 text-[13px] font-medium leading-snug text-amber-800 dark:text-amber-300'>
                    <ArrowRightLeft className='mt-0.5 h-3.5 w-3.5 flex-shrink-0' />
                    Se trasladará obligatoriamente (mínimo{' '}
                    {formatCurrency(fuente.monto_recibido)})
                  </span>
                ) : !tieneAbonos ? (
                  <span className='inline-flex items-start gap-1.5 text-[13px] font-medium leading-snug text-emerald-700 dark:text-emerald-400'>
                    <CheckCircle2 className='mt-0.5 h-3.5 w-3.5 flex-shrink-0' />
                    Sin desembolsos: se puede trasladar
                  </span>
                ) : null}
              </div>
            </div>
          )
        })}
      </div>

      {/* Formulario de motivo y autorización */}
      {validacion.valido ? (
        <div className='space-y-4 border-t border-slate-200 pt-4 dark:border-slate-700/60'>
          <h3 className='text-sm font-semibold text-slate-900 dark:text-white'>
            Datos del traslado
          </h3>

          {/* Motivo */}
          <div>
            <label className={s.label.base}>
              Motivo del traslado <span className={s.label.required}>*</span>
            </label>
            <textarea
              value={motivo}
              onChange={e => setMotivo(e.target.value)}
              placeholder='Por qué cambia de vivienda'
              rows={3}
              className={`${
                errorMotivo ? s.input.error : s.input.base
              } block resize-y`}
            />
            <p className={errorMotivo ? s.field.error : s.field.hint}>
              {errorMotivo ?? `${motivo.length} de mínimo 20 caracteres`}
            </p>
          </div>

          {/* Autorizado por */}
          <div>
            <label className={s.label.base}>
              Autorizado por <span className={s.label.required}>*</span>
            </label>
            <input
              type='text'
              value={autorizadoPor}
              onChange={e => setAutorizadoPor(e.target.value)}
              placeholder='Nombre de quien autorizó el traslado'
              className={errorAutorizadoPor ? s.input.error : s.input.base}
            />
            {errorAutorizadoPor ? (
              <p className={s.field.error}>{errorAutorizadoPor}</p>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  )
}
