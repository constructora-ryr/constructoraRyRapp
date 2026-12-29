/**
 * SeccionRevisionTraslado — Paso 3
 *
 * Muestra comparativa lado a lado (antes → después),
 * lista de acciones automáticas y advertencia de irreversibilidad.
 */

'use client'

import { AlertTriangle, CheckCircle2 } from 'lucide-react'

import { formatCurrency } from '@/lib/utils/format.utils'
import type {
  FuentePagoConfiguracion,
  ViviendaDetalle,
} from '@/modules/clientes/components/asignar-vivienda/types'
import type { FuenteConAbonos } from '@/modules/clientes/services/traslado-vivienda.service'
import { obtenerMontoParaCierre } from '@/modules/clientes/utils/fuentes-pago-campos.utils'
import type { TipoFuentePagoConCampos } from '@/modules/configuracion/types/campos-dinamicos.types'

import { styles as s } from '../../styles'

interface SeccionRevisionTrasladoProps {
  // Origen
  negociacionOrigen: Record<string, unknown> | null
  fuentesConAbonos: FuenteConAbonos[]
  // Destino
  viviendaDestinoSeleccionada: ViviendaDetalle | null
  proyectoDestinoNombre: string
  valorTotalDestino: number
  fuentes: FuentePagoConfiguracion[]
  tiposConCampos: TipoFuentePagoConCampos[]
  // Datos del traslado
  motivo: string
  autorizadoPor: string
  // Error
  errorApi: string | null
  // Navegación editar
  onEditarPaso1: () => void
  onEditarPaso2: () => void
}

export function SeccionRevisionTraslado({
  negociacionOrigen,
  fuentesConAbonos,
  viviendaDestinoSeleccionada,
  proyectoDestinoNombre,
  valorTotalDestino,
  fuentes,
  tiposConCampos,
  motivo,
  autorizadoPor,
  errorApi,
  onEditarPaso1,
  onEditarPaso2,
}: SeccionRevisionTrasladoProps) {
  const neg = negociacionOrigen
  const viviendaOrigen = neg?.viviendas as Record<string, unknown> | undefined
  const manzanaOrigen = viviendaOrigen?.manzanas as
    | Record<string, unknown>
    | undefined
  const proyectoOrigen = manzanaOrigen?.proyectos as
    | Record<string, unknown>
    | undefined

  const fuentesActivasNuevas = fuentes.filter(f => f.enabled)
  const totalAbonosTraslados = fuentesConAbonos
    .filter(f => !f.es_externa && f.monto_recibido > 0)
    .reduce((sum, f) => sum + (f.monto_recibido ?? 0), 0)
  const cantidadAbonosTraslados = fuentesConAbonos
    .filter(f => !f.es_externa && f.monto_recibido > 0)
    .reduce((sum, f) => sum + (f.abonos_count ?? 0), 0)

  return (
    <div className='space-y-4'>
      {/* Comparativa antes / después */}
      <div className='overflow-hidden rounded-lg ring-1 ring-slate-200 dark:ring-slate-700'>
        <div className='grid grid-cols-2 divide-x divide-slate-200 dark:divide-slate-700'>
          {/* ANTES */}
          <div className='min-w-0 p-3 sm:p-4'>
            <p className='mb-3 text-sm font-semibold text-slate-900 dark:text-white'>
              Antes
            </p>
            <div className='space-y-2.5'>
              <div>
                <p className='text-[13px] text-slate-600 dark:text-slate-400'>
                  Vivienda
                </p>
                <p className='text-sm font-semibold text-slate-900 dark:text-white'>
                  {manzanaOrigen?.nombre as string} · Casa{' '}
                  {viviendaOrigen?.numero as string}
                </p>
              </div>
              <div>
                <p className='text-[13px] text-slate-600 dark:text-slate-400'>
                  Proyecto
                </p>
                <p className='text-sm font-semibold text-slate-900 dark:text-white'>
                  {proyectoOrigen?.nombre as string}
                </p>
              </div>
              <div>
                <p className='text-[13px] text-slate-600 dark:text-slate-400'>
                  Valor total
                </p>
                <p className='text-sm text-slate-600 line-through dark:text-slate-400'>
                  {formatCurrency((neg?.valor_total_pagar as number) ?? 0)}
                </p>
              </div>
              <div>
                <p className='text-[13px] text-slate-600 dark:text-slate-400'>
                  Fuentes
                </p>
                <div className='space-y-1'>
                  {fuentesConAbonos.map(f => {
                    const capitalBase = f.parametrosCredito?.capital ?? null
                    const tieneDesglose =
                      capitalBase != null &&
                      capitalBase > 0 &&
                      capitalBase < f.monto_aprobado
                    return (
                      <div key={f.id} className='space-y-0.5'>
                        <p className='text-[13px] text-slate-700 dark:text-slate-300'>
                          • {f.tipo}:{' '}
                          <span className='font-semibold'>
                            {formatCurrency(f.monto_aprobado)}
                          </span>
                        </p>
                        {tieneDesglose ? (
                          <p className='pl-3 text-xs text-slate-600 dark:text-slate-400'>
                            Capital {formatCurrency(capitalBase)} + int.{' '}
                            {formatCurrency(f.monto_aprobado - capitalBase)}
                          </p>
                        ) : null}
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* DESPUÉS */}
          <div className='min-w-0 bg-slate-100 p-3 dark:bg-slate-700/50 sm:p-4'>
            <p className='mb-3 text-sm font-semibold text-slate-900 dark:text-white'>
              Después
            </p>
            <div className='space-y-2.5'>
              <div>
                <p className='text-[13px] text-slate-600 dark:text-slate-400'>
                  Vivienda
                </p>
                <p className='text-sm font-semibold text-slate-900 dark:text-white'>
                  {viviendaDestinoSeleccionada?.manzana_nombre} · Casa{' '}
                  {viviendaDestinoSeleccionada?.numero}
                </p>
              </div>
              <div>
                <p className='text-[13px] text-slate-600 dark:text-slate-400'>
                  Proyecto
                </p>
                <p className='text-sm font-semibold text-slate-900 dark:text-white'>
                  {proyectoDestinoNombre}
                </p>
              </div>
              <div>
                <p className='text-[13px] text-slate-600 dark:text-slate-400'>
                  Valor total
                </p>
                <p className='text-sm font-semibold text-slate-900 dark:text-white'>
                  {formatCurrency(valorTotalDestino)}
                </p>
              </div>
              <div>
                <p className='text-[13px] text-slate-600 dark:text-slate-400'>
                  Fuentes
                </p>
                <div className='space-y-1'>
                  {fuentesActivasNuevas.map(f => {
                    const tipoConCampos = tiposConCampos.find(
                      t => t.nombre === f.tipo
                    )
                    const camposConfig =
                      tipoConCampos?.configuracion_campos?.campos ?? []
                    const montoTotal = f.config?.monto_aprobado
                      ? f.config.monto_aprobado
                      : f.config
                        ? obtenerMontoParaCierre(
                            f.config,
                            tipoConCampos,
                            camposConfig
                          )
                        : 0
                    const capitalBase = f.config?.capital_para_cierre
                    const tieneDesglose =
                      capitalBase != null &&
                      capitalBase > 0 &&
                      capitalBase < montoTotal
                    return (
                      <div key={f.tipo} className='space-y-0.5'>
                        <p className='text-[13px] text-slate-700 dark:text-slate-300'>
                          • {f.tipo}:{' '}
                          <span className='font-semibold'>
                            {formatCurrency(montoTotal)}
                          </span>
                        </p>
                        {tieneDesglose && capitalBase != null ? (
                          <p className='pl-3 text-xs text-slate-600 dark:text-slate-400'>
                            Capital {formatCurrency(capitalBase)} + int.{' '}
                            {formatCurrency(montoTotal - capitalBase)}
                          </p>
                        ) : null}
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Datos del traslado */}
      <div className='border-t border-slate-200 pt-4 dark:border-slate-700/60'>
        <div className='grid grid-cols-1 gap-3 text-[13px] sm:grid-cols-2'>
          <div>
            <p className='text-slate-600 dark:text-slate-400'>Motivo</p>
            <p className='mt-0.5 break-words text-sm font-medium text-slate-900 dark:text-white'>
              {motivo}
            </p>
          </div>
          <div>
            <p className='text-slate-600 dark:text-slate-400'>Autorizado por</p>
            <p className='mt-0.5 break-words text-sm font-medium text-slate-900 dark:text-white'>
              {autorizadoPor}
            </p>
          </div>
        </div>

        <div className='-ml-2.5 mt-1 flex flex-wrap items-center'>
          <button type='button' onClick={onEditarPaso1} className={s.enlace}>
            Editar motivo
          </button>
          <button type='button' onClick={onEditarPaso2} className={s.enlace}>
            Editar vivienda y fuentes
          </button>
        </div>
      </div>

      {/* Acciones automáticas */}
      <div className='border-t border-slate-200 pt-4 dark:border-slate-700/60'>
        <p className='mb-2 text-sm font-semibold text-slate-900 dark:text-white'>
          Al confirmar pasará esto
        </p>
        <div className='space-y-2'>
          {[
            `Negociación actual → "Cerrada por Traslado"`,
            `Vivienda actual → estado "Disponible"`,
            `Nueva negociación → estado "Activa"`,
            `Vivienda destino → estado "Asignada"`,
            ...(cantidadAbonosTraslados > 0
              ? [
                  `${cantidadAbonosTraslados} abonos (${formatCurrency(totalAbonosTraslados)}) trasladados`,
                ]
              : []),
            `Registro completo en auditoría`,
          ].map((accion, i) => (
            <div
              key={i}
              className='flex items-start gap-2 text-[13px] leading-snug'
            >
              <CheckCircle2 className='mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600' />
              <span className='text-slate-700 dark:text-slate-300'>
                {accion}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Advertencia */}
      <div className={s.alert.warning}>
        <AlertTriangle className={s.alert.icon} />
        <div className={s.alert.content}>
          <p className={s.alert.title}>Acción irreversible</p>
          <p className={s.alert.message}>
            Una vez confirmado, la negociación actual quedará{' '}
            <strong>&ldquo;Cerrada por Traslado&rdquo;</strong> y no podrá ser
            reactivada. Esta acción queda registrada en la auditoría del
            sistema.
          </p>
        </div>
      </div>

      {/* Error API */}
      {errorApi ? (
        <div className={s.alert.error}>
          <AlertTriangle className={s.alert.icon} />
          <div className={s.alert.content}>
            <p className={s.alert.title}>Error al ejecutar el traslado</p>
            <p className={s.alert.message}>{errorApi}</p>
          </div>
        </div>
      ) : null}
    </div>
  )
}
