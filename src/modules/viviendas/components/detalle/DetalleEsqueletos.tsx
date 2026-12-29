/**
 * Skeletons del detalle de vivienda, con la forma de cada pestaña.
 */

import {
  Hueso,
  TarjetaEsqueleto,
  ZonaEsqueleto,
} from '@/shared/components/carga'
import { DetalleCargando } from '@/shared/components/detalle'

function TarjetaFilas({
  filas,
  className,
}: {
  filas: number
  className?: string
}) {
  return (
    <TarjetaEsqueleto className={className}>
      <Hueso className='mb-5 h-5 w-32' />
      <div className='divide-y divide-slate-200 border-t border-slate-200 dark:divide-slate-700/60 dark:border-slate-700/60'>
        {Array.from({ length: filas }, (_, i) => (
          <div key={i} className='flex h-[3.25rem] items-center gap-6'>
            <Hueso className='h-3.5 w-24' />
            <Hueso className={i % 2 ? 'h-4 w-2/5' : 'h-4 w-1/3'} />
          </div>
        ))}
      </div>
    </TarjetaEsqueleto>
  )
}

export function InfoEsqueleto() {
  return (
    <ZonaEsqueleto label='Cargando información de la vivienda'>
      <div className='grid gap-4 lg:grid-cols-2 lg:gap-5'>
        <TarjetaFilas filas={4} />
        <TarjetaFilas filas={4} />
        <TarjetaFilas filas={2} className='lg:col-span-2' />
      </div>
    </ZonaEsqueleto>
  )
}

export function AbonosEsqueleto() {
  return (
    <ZonaEsqueleto label='Cargando abonos'>
      <TarjetaFilas filas={5} />
    </ZonaEsqueleto>
  )
}

export function ViviendaDetalleCargando() {
  return (
    <DetalleCargando label='Cargando vivienda'>
      <InfoEsqueleto />
    </DetalleCargando>
  )
}
