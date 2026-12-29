'use client'

import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Clock,
  Home,
  Quote,
  X,
  XCircle,
} from 'lucide-react'

import { formatDateCompact } from '@/lib/utils/date.utils'
import type { ClienteInteres } from '@/modules/clientes/types'
import {
  CabeceraTarjeta,
  FichaIcono,
  SUPERFICIE,
} from '@/shared/components/detalle'
import { formatCOP, InsigniaEstado } from '@/shared/components/list-page'
import { cn } from '@/shared/utils/helpers'

import { ICONO_ORIGEN, INTERES_ESTADO_VISUAL } from './interes-visual'

interface InteresCardProps {
  interes: ClienteInteres
  canDescartar: boolean
  descartando: boolean
  onDescartar: (interes: ClienteInteres) => void
}

export function InteresCard({
  interes,
  canDescartar,
  descartando,
  onDescartar,
}: InteresCardProps) {
  const est =
    INTERES_ESTADO_VISUAL[interes.estado] ?? INTERES_ESTADO_VISUAL.Activo
  const IconoOrigen = ICONO_ORIGEN[interes.origen || 'Otro'] ?? AlertCircle
  const descartado = interes.estado === 'Descartado'
  const codigo = interes.vivienda_numero
    ? `${interes.manzana_nombre ?? ''}${interes.vivienda_numero}`
    : ''

  return (
    <article className={cn(SUPERFICIE, 'flex flex-col overflow-hidden')}>
      {/* El bloque toma el color del estado y lleva el código de la casa */}
      <CabeceraTarjeta
        icon={Building2}
        marca={codigo || undefined}
        bloque={est.gradient}
        titulo={interes.proyecto_nombre ?? 'Proyecto'}
        descripcion={
          interes.origen ? (
            <span className='inline-flex items-center gap-1.5'>
              <IconoOrigen className='h-4 w-4 flex-shrink-0' />
              {interes.origen}
            </span>
          ) : undefined
        }
        accion={
          <InsigniaEstado
            label={est.label}
            icon={est.icon}
            gradient={est.gradient}
            badge={est.badge}
          />
        }
      />

      <div className='flex flex-1 flex-col gap-3 px-4 py-3.5 sm:px-5'>
        <div className='flex items-center gap-3'>
          <FichaIcono
            icon={codigo ? Home : Building2}
            tono={descartado ? 'gris' : 'naranja'}
          />
          <div className='min-w-0'>
            <p className='text-[13px] text-slate-600 dark:text-slate-400'>
              {codigo ? `Le interesa la casa ${codigo}` : 'Le interesa'}
            </p>
            <p
              className={cn(
                'text-slate-900 dark:text-white',
                codigo && interes.vivienda_valor
                  ? 'text-base font-bold tabular-nums leading-tight'
                  : 'text-sm font-semibold'
              )}
            >
              {codigo
                ? interes.vivienda_valor
                  ? formatCOP(interes.vivienda_valor)
                  : 'Valor sin registrar'
                : 'El proyecto, sin casa elegida'}
            </p>
          </div>
        </div>

        {interes.notas ? (
          <div className='flex flex-1 gap-3 rounded-lg bg-amber-50 px-3 py-2.5 ring-1 ring-inset ring-amber-200 dark:bg-amber-500/10 dark:ring-amber-500/30'>
            <Quote
              aria-hidden
              className='h-4 w-4 flex-shrink-0 rotate-180 fill-current text-amber-500'
            />
            <p className='min-w-0 whitespace-pre-line break-words text-sm leading-relaxed text-slate-800 dark:text-slate-100'>
              {interes.notas}
            </p>
          </div>
        ) : descartado && interes.motivo_descarte ? null : (
          <p className='flex flex-1 items-center gap-3 rounded-lg bg-slate-50 px-3 py-2.5 text-sm text-slate-500 ring-1 ring-inset ring-slate-200 dark:bg-slate-900/40 dark:text-slate-400 dark:ring-slate-700/60'>
            <Quote aria-hidden className='h-4 w-4 flex-shrink-0 rotate-180' />
            Sin observaciones
          </p>
        )}

        {descartado && interes.motivo_descarte ? (
          <div className='flex flex-1 gap-3 rounded-lg bg-rose-50 px-3 py-2.5 ring-1 ring-inset ring-rose-200 dark:bg-rose-500/10 dark:ring-rose-500/30'>
            <XCircle
              aria-hidden
              className='h-4 w-4 flex-shrink-0 text-rose-600 dark:text-rose-400'
            />
            <div className='min-w-0'>
              <p className='text-[13px] font-semibold text-rose-800 dark:text-rose-300'>
                Motivo del descarte
              </p>
              <p className='break-words text-sm leading-relaxed text-slate-800 dark:text-slate-100'>
                {interes.motivo_descarte}
              </p>
            </div>
          </div>
        ) : null}

        {/* Pie pegado abajo: las tarjetas de una fila terminan alineadas */}
        <div className='mt-auto flex min-h-10 flex-wrap items-center justify-between gap-x-4 gap-y-2 pt-1'>
          <span
            className='inline-flex items-center gap-1.5 text-[13px] text-slate-600 dark:text-slate-400'
            title={formatDateCompact(interes.fecha_interes)}
          >
            <Clock className='h-4 w-4 flex-shrink-0' />
            Registrado{' '}
            {formatDistanceToNow(new Date(interes.fecha_interes), {
              addSuffix: true,
              locale: es,
            })}
          </span>
          {interes.estado === 'Activo' && canDescartar ? (
            <button
              type='button'
              onClick={() => onDescartar(interes)}
              disabled={descartando}
              className='inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-300 px-3 text-[13px] font-semibold text-slate-700 transition-colors hover:border-[#c62828] hover:bg-[#c62828] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c62828] disabled:opacity-50 dark:border-slate-600 dark:text-slate-200'
            >
              <X className='h-4 w-4' />
              {descartando ? 'Descartando…' : 'Descartar'}
            </button>
          ) : null}
          {interes.estado === 'Convertido' ? (
            <span className='inline-flex items-center gap-1.5 text-[13px] font-semibold text-emerald-700 dark:text-emerald-400'>
              <CheckCircle2 className='h-4 w-4' />
              Pasó a negociación
            </span>
          ) : null}
        </div>
      </div>
    </article>
  )
}
