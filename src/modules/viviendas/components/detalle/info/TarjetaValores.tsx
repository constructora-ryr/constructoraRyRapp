/**
 * De dónde sale el valor de la vivienda: base + notariales + recargo = total
 * y, si está negociada, el precio pactado. El avance del pago va en el
 * encabezado.
 */

'use client'

import {
  Banknote,
  FileSignature,
  Handshake,
  House,
  Signpost,
  type LucideIcon,
} from 'lucide-react'

import type { Vivienda } from '@/modules/viviendas/types'
import { formatCurrency } from '@/modules/viviendas/utils'
import {
  FichaIcono,
  TarjetaDetalle,
  type Tono,
} from '@/shared/components/detalle'

function Renglon({
  icon,
  tono,
  label,
  valor,
}: {
  icon: LucideIcon
  tono: Tono
  label: string
  valor: string
}) {
  return (
    <div className='flex min-h-12 flex-1 items-center gap-3 py-2'>
      <FichaIcono icon={icon} tono={tono} />
      <div className='flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-4'>
        <dt className='text-sm text-slate-600 dark:text-slate-300'>{label}</dt>
        <dd className='ml-auto whitespace-nowrap text-sm font-semibold tabular-nums text-slate-900 dark:text-white'>
          {valor}
        </dd>
      </div>
    </div>
  )
}

export function TarjetaValores({ vivienda }: { vivienda: Vivienda }) {
  const recargo = vivienda.es_esquinera ? vivienda.recargo_esquinera || 0 : 0
  const pactado = vivienda.valor_negociado

  return (
    <TarjetaDetalle icon={Banknote} tono='verde' titulo='Valores'>
      <dl className='-my-2 flex flex-1 flex-col'>
        <div className='flex flex-[3] flex-col divide-y divide-slate-200 dark:divide-slate-700/60'>
          <Renglon
            icon={House}
            tono='azul'
            label='Valor base'
            valor={formatCurrency(vivienda.valor_base || 0)}
          />
          <Renglon
            icon={FileSignature}
            tono='violeta'
            label='Gastos notariales'
            valor={`+ ${formatCurrency(vivienda.gastos_notariales || 0)}`}
          />
          {recargo > 0 ? (
            <Renglon
              icon={Signpost}
              tono='ambar'
              label='Recargo por esquinera'
              valor={`+ ${formatCurrency(recargo)}`}
            />
          ) : null}
        </div>
        <div className='-mx-4 flex flex-wrap items-center justify-between gap-x-4 border-y border-emerald-200 bg-emerald-50 px-4 py-2.5 dark:border-emerald-500/30 dark:bg-emerald-500/10 sm:-mx-5 sm:px-5'>
          <dt className='text-sm font-semibold text-slate-900 dark:text-white'>
            Valor total
          </dt>
          <dd className='ml-auto whitespace-nowrap font-[family-name:var(--font-jakarta)] text-lg font-bold tabular-nums tracking-tight text-emerald-700 dark:text-emerald-400'>
            {formatCurrency(vivienda.valor_total || 0)}
          </dd>
        </div>
        {pactado ? (
          <div className='flex flex-1 flex-col'>
            <Renglon
              icon={Handshake}
              tono='marca'
              label='Precio pactado en la negociación'
              valor={formatCurrency(pactado)}
            />
          </div>
        ) : null}
      </dl>
    </TarjetaDetalle>
  )
}
