'use client'

/**
 * Pagos recibidos del cliente, como un extracto: una fila por pago (más
 * reciente primero) con la fecha, la fuente, el recibo y el monto. El total va
 * en la cabecera y sigue al filtro.
 * Un clic abre el recibo con sus acciones. Muestra los más recientes y el
 * resto al pedirlo, para que la lista no crezca sin fin.
 */

import { useMemo, useState } from 'react'

import {
  ArrowRightLeft,
  ChevronDown,
  ChevronRight,
  Receipt,
} from 'lucide-react'

import { formatDateCompact } from '@/lib/utils/date.utils'
import { fuenteVisual } from '@/modules/abonos/components/lista/fuente-visual'
import type { AbonoHistorial, FuentePago } from '@/modules/abonos/types'
import { formatearNumeroRecibo } from '@/modules/abonos/utils/formato-recibo'
import { Hueso } from '@/shared/components/carga'
import {
  FichaIcono,
  TarjetaDetalle,
  VacioDetalle,
} from '@/shared/components/detalle'
import { formatCOP } from '@/shared/components/list-page'
import { esCreditoConstructora } from '@/shared/constants/fuentes-pago.constants'
import { cn } from '@/shared/utils/helpers'

/** Pagos visibles antes de "Ver anteriores" */
const VISIBLES = 8

interface TimelineAbonosProps {
  abonos: AbonoHistorial[]
  fuentesPago?: Pick<FuentePago, 'id' | 'tipo' | 'entidad'>[]
  loading: boolean
  onVerDetalle: (abono: AbonoHistorial) => void
}

export function TimelineAbonos({
  abonos,
  fuentesPago = [],
  loading,
  onVerDetalle,
}: TimelineAbonosProps) {
  const tipoDe = useMemo(() => {
    const mapa = new Map(fuentesPago.map(f => [f.id, f.tipo]))
    return (a: AbonoHistorial) =>
      mapa.get(a.fuente_pago_id) ?? a.fuente_tipo ?? null
  }, [fuentesPago])
  // Banco o caja de la fuente: el extracto se entiende sin mirar arriba
  const entidadDe = useMemo(() => {
    const mapa = new Map(fuentesPago.map(f => [f.id, f.entidad]))
    return (a: AbonoHistorial) => mapa.get(a.fuente_pago_id) || null
  }, [fuentesPago])

  // N° de cuota de los pagos del crédito con la constructora: por fuente y
  // en orden de fecha (el orden de pago = orden de cuota)
  const numeroCuota = useMemo(() => {
    const mapa = new Map<string, number>()
    const porFuente = new Map<string, AbonoHistorial[]>()
    for (const a of abonos) {
      if (!esCreditoConstructora(tipoDe(a))) continue
      const grupo = porFuente.get(a.fuente_pago_id) ?? []
      grupo.push(a)
      porFuente.set(a.fuente_pago_id, grupo)
    }
    for (const grupo of porFuente.values()) {
      ;[...grupo]
        .sort(
          (x, y) =>
            new Date(x.fecha_abono).getTime() -
            new Date(y.fecha_abono).getTime()
        )
        .forEach((a, i) => mapa.set(a.id, i + 1))
    }
    return mapa
  }, [abonos, tipoDe])

  // Filtro por fuente (solo si los pagos vienen de más de una)
  const [fuenteFiltro, setFuenteFiltro] = useState<string>('todas')
  const chipsFuente = useMemo(() => {
    const conteo = new Map<string, number>()
    for (const a of abonos) {
      const t = tipoDe(a) ?? 'Pago'
      conteo.set(t, (conteo.get(t) ?? 0) + 1)
    }
    return [...conteo.entries()].map(([tipo, n]) => ({ tipo, n }))
  }, [abonos, tipoDe])
  const filtrados =
    fuenteFiltro === 'todas'
      ? abonos
      : abonos.filter(a => (tipoDe(a) ?? 'Pago') === fuenteFiltro)

  const [verTodos, setVerTodos] = useState(false)
  const ocultos = Math.max(0, filtrados.length - VISIBLES)
  const visibles = verTodos ? filtrados : filtrados.slice(0, VISIBLES)
  const totalFiltrado = filtrados.reduce((s, a) => s + (a.monto || 0), 0)

  const filtros =
    !loading && chipsFuente.length > 1 ? (
      <div
        role='radiogroup'
        aria-label='Filtrar pagos por fuente'
        className='flex flex-wrap gap-1.5'
      >
        {[{ tipo: 'todas', n: abonos.length }, ...chipsFuente].map(c => {
          const activo = fuenteFiltro === c.tipo
          return (
            <button
              key={c.tipo}
              type='button'
              role='radio'
              aria-checked={activo}
              onClick={() => {
                setFuenteFiltro(c.tipo)
                setVerTodos(false)
              }}
              className={cn(
                'inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c62828]',
                activo
                  ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-700/50 dark:text-slate-200 dark:hover:bg-slate-700'
              )}
            >
              {c.tipo === 'todas' ? 'Todas' : c.tipo}
              <span
                className={cn(
                  'tabular-nums',
                  !activo && 'text-slate-500 dark:text-slate-400'
                )}
              >
                {c.n}
              </span>
            </button>
          )
        })}
      </div>
    ) : null

  if (!loading && abonos.length === 0)
    return (
      <VacioDetalle icon={Receipt} titulo='Aún no hay pagos registrados'>
        Aparecerán aquí al registrar el primer abono o desembolso.
      </VacioDetalle>
    )

  return (
    <TarjetaDetalle
      icon={Receipt}
      tono='verde'
      titulo='Pagos recibidos'
      descripcion={
        loading ? (
          'Cargando…'
        ) : (
          <span className='tabular-nums'>
            {formatCOP(totalFiltrado)} en {filtrados.length} recibo
            {filtrados.length !== 1 ? 's' : ''}
          </span>
        )
      }
      accion={filtros}
    >
      {loading ? (
        <div className='space-y-4 py-1'>
          {[0, 1, 2].map(i => (
            <div key={i} className='flex items-center gap-3'>
              <Hueso className='h-8 w-8 rounded-lg' />
              <div className='flex-1 space-y-1.5'>
                <Hueso className='h-3 w-32' />
                <Hueso className='h-3 w-48' />
              </div>
              <Hueso className='h-4 w-24' />
            </div>
          ))}
        </div>
      ) : (
        <ul className='-my-1.5 divide-y divide-slate-200 dark:divide-slate-700/60'>
          {visibles.map(abono => (
            <FilaPago
              key={abono.id}
              abono={abono}
              tipo={tipoDe(abono)}
              entidad={entidadDe(abono)}
              cuota={numeroCuota.get(abono.id)}
              onVerDetalle={onVerDetalle}
            />
          ))}
          {ocultos > 0 ? (
            <li>
              <button
                type='button'
                onClick={() => setVerTodos(v => !v)}
                aria-expanded={verTodos}
                className='flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg text-sm font-semibold text-[#c62828] transition-colors hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#c62828] dark:text-red-400 dark:hover:bg-red-500/10'
              >
                {verTodos
                  ? 'Ver solo los más recientes'
                  : `Ver los ${ocultos} anteriores`}
                <ChevronDown
                  className={cn(
                    'h-4 w-4 transition-transform',
                    verTodos && 'rotate-180'
                  )}
                />
              </button>
            </li>
          ) : null}
        </ul>
      )}
    </TarjetaDetalle>
  )
}

/** Una línea del extracto: fuente, recibo · método · referencia y monto */
function FilaPago({
  abono,
  tipo,
  entidad,
  cuota,
  onVerDetalle,
}: {
  abono: AbonoHistorial
  tipo: string | null
  entidad: string | null
  cuota?: number
  onVerDetalle: (abono: AbonoHistorial) => void
}) {
  const { icon, tono } = fuenteVisual(tipo ?? '')
  const trasladado = Boolean(abono.trasladado_desde_negociacion_id)
  const origen = [entidad, abono.metodo_pago].filter(Boolean).join(' · ')

  return (
    <li>
      <button
        type='button'
        onClick={() => onVerDetalle(abono)}
        className='group -mx-3 flex w-[calc(100%+1.5rem)] items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#c62828] dark:hover:bg-slate-700/40'
      >
        <FichaIcono
          icon={trasladado ? ArrowRightLeft : icon}
          tono={trasladado ? 'ambar' : tono}
        />
        <span className='grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-0.5 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_7rem_8.5rem]'>
          <span className='min-w-0'>
            <span className='flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold leading-snug text-slate-900 dark:text-white'>
              {tipo ?? 'Pago'}
              {cuota ? (
                <span className='rounded-md bg-slate-100 px-1.5 py-px text-xs font-semibold text-slate-700 dark:bg-slate-700 dark:text-slate-200'>
                  Cuota {cuota}
                </span>
              ) : null}
              {trasladado ? (
                <span className='rounded-md bg-amber-100 px-1.5 py-px text-xs font-semibold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300'>
                  Trasladado
                </span>
              ) : null}
            </span>
            {origen ? (
              <span className='block text-[13px] leading-snug text-slate-600 dark:text-slate-400'>
                {origen}
              </span>
            ) : null}
          </span>
          {/* En celular el recibo y la fecha bajan a la segunda línea */}
          <span className='order-3 min-w-0 text-[13px] tabular-nums text-slate-600 dark:text-slate-400 md:order-none'>
            {abono.numero_recibo
              ? formatearNumeroRecibo(abono.numero_recibo)
              : null}
            {abono.numero_referencia ? (
              <span className='block truncate'>
                Ref. {abono.numero_referencia}
              </span>
            ) : null}
          </span>
          <time
            dateTime={abono.fecha_abono}
            className='order-4 text-right text-[13px] tabular-nums text-slate-600 dark:text-slate-400 md:order-none md:text-left md:text-sm'
          >
            {formatDateCompact(abono.fecha_abono)}
          </time>
          <span className='order-2 text-right text-sm font-bold tabular-nums text-slate-900 dark:text-white md:order-none'>
            {formatCOP(abono.monto)}
          </span>
        </span>
        <ChevronRight className='h-4 w-4 flex-shrink-0 text-slate-400 transition-colors group-hover:text-[#c62828] dark:group-hover:text-red-400' />
      </button>
    </li>
  )
}
