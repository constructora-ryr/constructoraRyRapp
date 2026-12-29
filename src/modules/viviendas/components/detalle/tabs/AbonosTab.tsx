/**
 * Pestaña Abonos del detalle de vivienda: los abonos activos de la
 * negociación vigente. Lo abonado y el saldo van en el encabezado.
 */

'use client'

import { ArrowUpRight, Banknote, Receipt, Wallet } from 'lucide-react'

import Link from 'next/link'

import { formatDateCompact } from '@/lib/utils/date.utils'
import { getShortId } from '@/lib/utils/slug.utils'
import { formatearNumeroRecibo } from '@/modules/abonos/utils/formato-recibo'
import { useAbonosViviendaTab } from '@/modules/viviendas/hooks/useAbonosViviendaTab'
import type { Vivienda } from '@/modules/viviendas/types'
import { formatCurrency } from '@/modules/viviendas/utils'
import {
  ACCION_CABECERA,
  FichaIcono,
  TarjetaDetalle,
  VacioDetalle,
} from '@/shared/components/detalle'

import { AbonosEsqueleto } from '../DetalleEsqueletos'

export function AbonosTab({
  vivienda,
  puedeVerAbonos,
}: {
  vivienda: Vivienda
  puedeVerAbonos: boolean
}) {
  const { abonos, cargando } = useAbonosViviendaTab(vivienda.negociacion_id)
  const cliente = vivienda.clientes

  if (cargando) return <AbonosEsqueleto />

  if (abonos.length === 0) {
    return (
      <VacioDetalle icon={Receipt} titulo='Todavía no hay abonos'>
        {vivienda.negociacion_id
          ? 'Los abonos que registre el cliente aparecerán aquí.'
          : 'La vivienda no tiene una venta en curso.'}
      </VacioDetalle>
    )
  }

  return (
    <TarjetaDetalle
      icon={Wallet}
      tono='verde'
      titulo={abonos.length === 1 ? '1 abono' : `${abonos.length} abonos`}
      descripcion={
        <>
          {formatCurrency(vivienda.total_abonado || 0)} recibidos,{' '}
          {vivienda.porcentaje_pagado ?? 0}% del precio
        </>
      }
      accion={
        cliente && puedeVerAbonos ? (
          <Link
            href={`/abonos/${getShortId(cliente.id)}`}
            className={ACCION_CABECERA}
          >
            Ver en Abonos
            <ArrowUpRight className='h-4 w-4' />
          </Link>
        ) : null
      }
    >
      <ul className='-my-1.5 divide-y divide-slate-200 dark:divide-slate-700/60'>
        {abonos.map(a => (
          <li key={a.id} className='flex items-center gap-3 py-2.5'>
            <FichaIcono icon={Banknote} tono='verde' />
            <div className='grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-0.5 md:grid-cols-[9rem_minmax(0,1.2fr)_minmax(0,1.4fr)_9rem]'>
              <span className='text-sm font-semibold tabular-nums text-slate-900 dark:text-white'>
                {formatDateCompact(a.fecha_abono)}
              </span>
              <span className='col-start-1 text-sm text-slate-900 dark:text-white md:col-start-auto'>
                {a.fuente}
              </span>
              <span className='col-start-1 text-[13px] text-slate-600 dark:text-slate-400 md:col-start-auto'>
                Recibo {formatearNumeroRecibo(a.numero_recibo)}, {a.metodo_pago}
                {a.numero_referencia ? `, ref. ${a.numero_referencia}` : ''}
              </span>
              <span className='col-start-2 row-span-3 row-start-1 text-right font-[family-name:var(--font-jakarta)] text-sm font-bold tabular-nums tracking-tight text-emerald-700 dark:text-emerald-400 md:col-start-auto md:row-span-1 md:row-start-auto'>
                {formatCurrency(a.monto)}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </TarjetaDetalle>
  )
}
