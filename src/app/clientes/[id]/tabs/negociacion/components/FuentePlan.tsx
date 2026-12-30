'use client'

/**
 * Renglón de una fuente en el plan de pagos: qué es, cuánto aprobó, cuánto ha
 * entrado y qué falta. El color y el ícono salen de la configuración
 * (tipos_fuentes_pago.color / icono).
 */

import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Pencil,
  type LucideIcon,
} from 'lucide-react'

import { formatDateForDisplay } from '@/lib/utils/date.utils'
import type { FuentePago } from '@/modules/clientes/services/fuentes-pago.service'
import { ACCION_TARJETA } from '@/shared/components/detalle'
import { formatCOP } from '@/shared/components/list-page'
import { iconoFuente } from '@/shared/constants/fuente-iconos'
import {
  esCreditoConstructora,
  esCreditoHipotecario,
  esSubsidioCajaCompensacion,
  esSubsidioMiCasaYa,
  getFuenteColorClasses,
} from '@/shared/constants/fuentes-pago.constants'
import { cn } from '@/shared/utils/helpers'

export interface DocsPendientesInfo {
  total: number
  obligatorios: number
  docs: { nombre: string; obligatorio: boolean }[]
}

interface FuentePlanProps {
  fuente: FuentePago
  valorVivienda: number
  docsPendientes?: DocsPendientesInfo
  /** tipos_fuentes_pago.color */
  colorToken?: string
  /** tipos_fuentes_pago.icono */
  iconoNombre?: string
  cuotasExpandidas?: boolean
  onToggleCuotas?: () => void
  onEditarActa?: () => void
  onEditarReferencia?: () => void
}

function textoDocs({ total, obligatorios }: DocsPendientesInfo) {
  const n = obligatorios > 0 ? obligatorios : total
  const tipo = obligatorios > 0 ? 'obligatorio' : 'pendiente'
  return n === 1
    ? `Falta 1 documento ${tipo}`
    : `Faltan ${n} documentos ${tipo}s`
}

export function FuentePlan({
  fuente,
  valorVivienda,
  docsPendientes,
  colorToken,
  iconoNombre,
  cuotasExpandidas,
  onToggleCuotas,
  onEditarActa,
  onEditarReferencia,
}: FuentePlanProps) {
  const color = getFuenteColorClasses(colorToken)
  const Icono = iconoFuente(iconoNombre)
  const esCredito = esCreditoConstructora(fuente.tipo)
  const esHipotecario = esCreditoHipotecario(fuente.tipo)
  const esSubsidioConActa =
    esSubsidioCajaCompensacion(fuente.tipo) || esSubsidioMiCasaYa(fuente.tipo)

  // Crédito constructora: capital = capital_para_cierre, total = monto_aprobado
  const capital = fuente.capital_para_cierre ?? fuente.monto_aprobado
  const montoTotal = fuente.monto_aprobado
  const intereses =
    esCredito && fuente.capital_para_cierre != null
      ? montoTotal - fuente.capital_para_cierre
      : 0

  // % del precio de la vivienda que cubre esta fuente
  const pct = valorVivienda > 0 ? (capital / valorVivienda) * 100 : 0
  const recibido = fuente.monto_recibido ?? 0
  const pctRecibido =
    montoTotal > 0 ? Math.min(100, (recibido / montoTotal) * 100) : 0
  const completa = pctRecibido >= 100

  const detalle =
    esCredito && intereses > 0
      ? `Capital ${formatCOP(capital)} + ${formatCOP(intereses)} de intereses`
      : esSubsidioConActa && fuente.numero_referencia
        ? `Acta ${fuente.numero_referencia}${fuente.fecha_acta ? ` del ${formatDateForDisplay(fuente.fecha_acta)}` : ''}`
        : esHipotecario && fuente.numero_referencia
          ? `Referencia ${fuente.numero_referencia}`
          : null

  const accion: {
    icon: LucideIcon
    label: string
    onClick: () => void
    desplegable?: boolean
  } | null =
    esCredito && onToggleCuotas
      ? {
          icon: ChevronDown,
          label: cuotasExpandidas ? 'Ocultar cuotas' : 'Ver cuotas',
          onClick: onToggleCuotas,
          desplegable: true,
        }
      : esSubsidioConActa && onEditarActa
        ? { icon: Pencil, label: 'Editar acta', onClick: onEditarActa }
        : esHipotecario && onEditarReferencia
          ? {
              icon: Pencil,
              label: 'Editar referencia',
              onClick: onEditarReferencia,
            }
          : null
  const AccionIcono = accion?.icon

  return (
    <li className='grid gap-x-6 gap-y-2 py-3 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_10.5rem] lg:items-center'>
      <div className='flex min-w-0 items-start gap-3'>
        <span
          aria-hidden
          className={cn(
            'flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg',
            color.badge
          )}
        >
          <Icono className='h-4 w-4' />
        </span>
        <div className='min-w-0'>
          <p className='text-sm font-semibold leading-snug text-slate-900 dark:text-white'>
            {fuente.tipo}
          </p>
          {fuente.entidad ? (
            <p className='text-[13px] text-slate-600 dark:text-slate-300'>
              {fuente.entidad}
            </p>
          ) : null}
          {detalle ? (
            <p className='text-[13px] text-slate-600 dark:text-slate-400'>
              {detalle}
            </p>
          ) : null}
          {docsPendientes === undefined ? null : docsPendientes.total > 0 ? (
            <p className='mt-1 flex items-center gap-1.5 text-sm font-medium text-amber-800 dark:text-amber-300'>
              <AlertCircle className='h-4 w-4 flex-shrink-0' />
              {textoDocs(docsPendientes)}
            </p>
          ) : (
            <p className='mt-1 flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400'>
              <CheckCircle2 className='h-4 w-4 flex-shrink-0 text-emerald-600 dark:text-emerald-400' />
              Documentos al día
            </p>
          )}
        </div>
      </div>

      <div className='min-w-0'>
        <div className='flex flex-wrap items-baseline justify-between gap-x-3'>
          <span className='text-sm font-bold tabular-nums tracking-tight text-slate-900 dark:text-white'>
            {formatCOP(montoTotal)}
          </span>
          <span className='text-[13px] tabular-nums text-slate-600 dark:text-slate-400'>
            {pct.toLocaleString('es-CO', { maximumFractionDigits: 1 })}% del
            valor
          </span>
        </div>
        {completa ? null : (
          <div className='mt-1 h-1.5 overflow-hidden rounded-[4px] bg-slate-200 dark:bg-slate-700'>
            <div
              className={cn('h-full rounded-[4px]', color.barra)}
              style={{ width: `${pctRecibido}%` }}
            />
          </div>
        )}
        <p className='mt-1 text-[13px] tabular-nums text-slate-600 dark:text-slate-300'>
          {completa ? (
            <span className='inline-flex items-center gap-1.5'>
              <CheckCircle2 className='h-4 w-4 text-emerald-600 dark:text-emerald-400' />
              Recibida completa
            </span>
          ) : recibido > 0 ? (
            <>
              Recibido {formatCOP(recibido)}, falta{' '}
              {formatCOP(montoTotal - recibido)}
            </>
          ) : (
            'Sin abonos todavía'
          )}
        </p>
      </div>

      {accion && AccionIcono ? (
        <button
          type='button'
          onClick={accion.onClick}
          aria-expanded={accion.desplegable ? !!cuotasExpandidas : undefined}
          className={cn(
            ACCION_TARJETA,
            // Editar un dato es secundario: gris, y rojo al pasar el cursor
            !accion.desplegable &&
              'text-slate-600 hover:text-[#c62828] dark:text-slate-300 dark:hover:text-red-300',
            '-ml-3 justify-self-start md:col-span-2 lg:col-span-1 lg:ml-0 lg:justify-self-end'
          )}
        >
          <AccionIcono
            className={cn(
              'h-4 w-4 transition-transform',
              accion.desplegable && cuotasExpandidas && 'rotate-180'
            )}
          />
          {accion.label}
        </button>
      ) : null}
    </li>
  )
}
