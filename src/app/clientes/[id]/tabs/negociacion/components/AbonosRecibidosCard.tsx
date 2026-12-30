'use client'

/**
 * Abonos recibidos de la negociación. Cada fila usa el color de su fuente
 * y al hacer clic abre el visor de abonos (comprobante + detalle) sin salir
 * del cliente.
 */

import { useState } from 'react'

import {
  ArrowUpRight,
  ChevronRight,
  FileText,
  Lock,
  Wallet,
} from 'lucide-react'

import Link from 'next/link'

import { formatDateCompact } from '@/lib/utils/date.utils'
import { getShortId } from '@/lib/utils/slug.utils'
import { AbonoDetalleModal } from '@/modules/abonos/components/abono-detalle-modal/AbonoDetalleModal'
import type { AbonoParaDetalle } from '@/modules/abonos/components/abono-detalle-modal/useAbonoDetalle'
import { useEstadoCuentaPdf } from '@/modules/abonos/components/estado-cuenta-pdf/useEstadoCuentaPdf'
import { formatearNumeroRecibo } from '@/modules/abonos/utils/formato-recibo'
import {
  ACCION_CABECERA,
  TarjetaDetalle,
  VacioDetalle,
} from '@/shared/components/detalle'
import { formatCOP } from '@/shared/components/list-page'
import { iconoFuente } from '@/shared/constants/fuente-iconos'
import { getFuenteColorClasses } from '@/shared/constants/fuentes-pago.constants'
import { cn } from '@/shared/utils/helpers'

import { MAX_ABONOS_RECIENTES } from '../hooks/useNegociacionTab'

export interface AbonoNegociacion {
  id: string
  numero_recibo?: string | number | null
  fuente_pago_id?: string | null
  monto: number
  fecha_abono: string
  fecha_creacion?: string | null
  metodo_pago?: string | null
  numero_referencia?: string | null
  notas?: string | null
  comprobante_url?: string | null
  estado?: string | null
}

interface AbonosRecibidosCardProps {
  abonos: AbonoNegociacion[]
  isLoading: boolean
  fuentes: { id: string; tipo: string; entidad?: string | null }[]
  tiposFuentes: {
    nombre: string
    color?: string | null
    icono?: string | null
  }[]
  /** Hay descuadre: el registro de abonos está bloqueado */
  bloqueado: boolean
  canVerAbonos: boolean
  /** Contexto para el visor de abonos */
  contexto: {
    cliente: {
      id: string
      nombres: string
      apellidos: string
      tipo_documento: string
      numero_documento: string
    }
    negociacion: { id: string; estado: string }
    vivienda: { id: string; numero: string; manzana: string }
    proyecto: { id: string; nombre: string }
    financiero: {
      valorTotal: number
      totalAbonado: number
      saldoPendiente: number
    }
  }
}

export function AbonosRecibidosCard({
  abonos,
  isLoading,
  fuentes,
  tiposFuentes,
  bloqueado,
  canVerAbonos,
  contexto,
}: AbonosRecibidosCardProps) {
  const [abierto, setAbierto] = useState<AbonoParaDetalle | null>(null)
  const estadoCuenta = useEstadoCuentaPdf(contexto.negociacion.id)
  const conEstadoCuenta =
    fuentes.length > 0 &&
    ['Activa', 'Suspendida', 'Completada'].includes(contexto.negociacion.estado)
  const fuenteMap = new Map(fuentes.map(f => [f.id, f]))
  const configDe = (tipo?: string) => tiposFuentes.find(t => t.nombre === tipo)

  const aDetalle = (a: AbonoNegociacion): AbonoParaDetalle => {
    const f = a.fuente_pago_id ? fuenteMap.get(a.fuente_pago_id) : undefined
    return {
      id: a.id,
      numero_recibo: String(a.numero_recibo ?? ''),
      monto: Number(a.monto),
      fecha_abono: a.fecha_abono,
      metodo_pago: a.metodo_pago ?? '',
      numero_referencia: a.numero_referencia ?? null,
      comprobante_url: a.comprobante_url ?? null,
      notas: a.notas ?? null,
      fecha_creacion: a.fecha_creacion ?? a.fecha_abono,
      estado: a.estado === 'Anulado' ? 'Anulado' : 'Activo',
      negociacion: {
        id: contexto.negociacion.id,
        estado: contexto.negociacion
          .estado as AbonoParaDetalle['negociacion']['estado'],
      },
      cliente: contexto.cliente,
      vivienda: {
        id: contexto.vivienda.id,
        numero: contexto.vivienda.numero,
        manzana: { identificador: contexto.vivienda.manzana },
      },
      proyecto: contexto.proyecto,
      fuente_pago: {
        id: f?.id ?? a.fuente_pago_id ?? '',
        tipo: f?.tipo ?? 'Sin fuente',
        entidad: f?.entidad ?? null,
      },
    }
  }

  return (
    <TarjetaDetalle
      icon={Wallet}
      titulo='Abonos recibidos'
      descripcion={
        abonos.length > 0 ? (
          <span className='tabular-nums'>
            {abonos.length >= MAX_ABONOS_RECIENTES
              ? `Los últimos ${abonos.length}`
              : `${abonos.length} ${abonos.length === 1 ? 'abono' : 'abonos'}`}
          </span>
        ) : undefined
      }
      accion={
        canVerAbonos ? (
          <div className='flex flex-wrap items-center gap-1'>
            {conEstadoCuenta ? (
              <button
                type='button'
                onClick={() => void estadoCuenta.generar()}
                disabled={estadoCuenta.generando}
                className={cn(ACCION_CABECERA, 'disabled:opacity-60')}
              >
                <FileText className='h-4 w-4' />
                Estado de cuenta
              </button>
            ) : null}
            <Link
              href={`/abonos/${getShortId(contexto.cliente.id)}`}
              className={ACCION_CABECERA}
            >
              Ir a abonos
              <ArrowUpRight className='h-4 w-4' />
            </Link>
          </div>
        ) : undefined
      }
    >
      {bloqueado ? (
        <p className='mb-3 flex items-start gap-2 text-sm font-medium text-[#a81f22] dark:text-red-300'>
          <Lock className='mt-0.5 h-4 w-4 flex-shrink-0' />
          No se pueden registrar abonos hasta corregir el descuadre financiero.
        </p>
      ) : null}

      {isLoading && abonos.length === 0 ? (
        <div aria-hidden className='space-y-3 pt-2'>
          {[1, 2, 3].map(i => (
            <div
              key={i}
              className='h-14 animate-pulse rounded-lg bg-slate-200/70 dark:bg-slate-700/40'
            />
          ))}
        </div>
      ) : abonos.length === 0 ? (
        <VacioDetalle icon={Wallet} titulo='Aún no hay abonos'>
          Los pagos del cliente aparecerán aquí a medida que se registren.
        </VacioDetalle>
      ) : (
        <ul className='-my-1.5 divide-y divide-slate-200 dark:divide-slate-700/60'>
          {abonos.map(a => {
            const f = a.fuente_pago_id
              ? fuenteMap.get(a.fuente_pago_id)
              : undefined
            const config = configDe(f?.tipo)
            const Icono = iconoFuente(config?.icono ?? undefined)
            return (
              <li key={a.id}>
                <button
                  type='button'
                  onClick={() => setAbierto(aDetalle(a))}
                  className='group -mx-3 flex w-[calc(100%+1.5rem)] items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#c62828] dark:hover:bg-slate-700/40'
                >
                  <span
                    aria-hidden
                    className={cn(
                      'flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg',
                      getFuenteColorClasses(config?.color).badge
                    )}
                  >
                    <Icono className='h-4 w-4' />
                  </span>
                  <div className='grid min-w-0 flex-1 gap-x-4 gap-y-0.5 md:grid-cols-[7.5rem_minmax(0,1fr)_7rem_9rem] md:items-center'>
                    <span className='order-3 text-sm text-slate-600 dark:text-slate-300 md:order-none'>
                      {formatDateCompact(a.fecha_abono)}
                    </span>
                    <span className='order-2 min-w-0 md:order-none'>
                      <span className='block text-sm font-semibold text-slate-900 dark:text-white'>
                        {f?.tipo ?? 'Sin fuente'}
                        {f?.entidad ? `, ${f.entidad}` : ''}
                      </span>
                      {a.metodo_pago ? (
                        <span className='block text-[13px] text-slate-600 dark:text-slate-400'>
                          {a.metodo_pago}
                        </span>
                      ) : null}
                    </span>
                    <span className='order-4 text-sm font-medium tabular-nums text-slate-600 dark:text-slate-300 md:order-none'>
                      {a.numero_recibo
                        ? formatearNumeroRecibo(a.numero_recibo)
                        : ''}
                    </span>
                    <span className='order-1 text-sm font-bold tabular-nums text-slate-900 dark:text-white md:order-none md:text-right'>
                      {formatCOP(Number(a.monto))}
                    </span>
                  </div>
                  <ChevronRight className='h-4 w-4 flex-shrink-0 text-slate-400 transition-colors group-hover:text-[#c62828] dark:group-hover:text-red-400' />
                </button>
              </li>
            )
          })}
        </ul>
      )}

      <AbonoDetalleModal
        abono={abierto}
        isOpen={!!abierto}
        onClose={() => setAbierto(null)}
        canVerCliente={false}
        negociacionFinancials={contexto.financiero}
      />
    </TarjetaDetalle>
  )
}
