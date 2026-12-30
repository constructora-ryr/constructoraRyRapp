/**
 * Skeletons de las pestañas del detalle de cliente. Se usan tanto mientras
 * llega el código de la pestaña (dynamic import) como mientras llegan sus
 * datos, para que la transición sea continua: skeleton → contenido.
 */

import {
  Hueso,
  TarjetaEsqueleto,
  ZonaEsqueleto,
} from '@/shared/components/carga'

/** Filas de una lista: título, detalle y valor a la derecha */
function Filas({ total }: { total: number }) {
  return (
    <div className='divide-y divide-slate-200 dark:divide-slate-700/60'>
      {Array.from({ length: total }, (_, i) => (
        <div key={i} className='flex items-center gap-4 py-4'>
          <div className='min-w-0 flex-1 space-y-2'>
            <Hueso className={i % 2 ? 'h-4 w-1/2' : 'h-4 w-2/3'} />
            <Hueso className='h-3.5 w-1/3' />
          </div>
          <Hueso className='h-5 w-24 flex-shrink-0' />
        </div>
      ))}
    </div>
  )
}

export function InteresesEsqueleto() {
  return (
    <ZonaEsqueleto label='Cargando intereses' className='space-y-5'>
      <div className='flex items-center justify-between gap-3'>
        <Hueso className='h-10 w-64 max-w-[60%] rounded-lg' />
        <Hueso className='h-10 w-36 rounded-lg' />
      </div>
      <TarjetaEsqueleto>
        <Filas total={3} />
      </TarjetaEsqueleto>
    </ZonaEsqueleto>
  )
}

export function NegociacionEsqueleto() {
  return (
    <ZonaEsqueleto label='Cargando negociación' className='space-y-5'>
      {/* Etapas y valor de la vivienda */}
      {[3, 4].map(columnas => (
        <TarjetaEsqueleto key={columnas}>
          <Hueso className='mb-5 h-5 w-48' />
          <div className='flex flex-col gap-5 md:flex-row'>
            {Array.from({ length: columnas }, (_, i) => (
              <div key={i} className='flex-1 space-y-2'>
                <Hueso className='h-4 w-28' />
                <Hueso className='h-5 w-36' />
              </div>
            ))}
          </div>
        </TarjetaEsqueleto>
      ))}

      {/* Plan de pagos y abonos recibidos */}
      {[0, 1].map(i => (
        <TarjetaEsqueleto key={i}>
          <Hueso className='mb-2 h-5 w-44' />
          <Filas total={3} />
        </TarjetaEsqueleto>
      ))}
    </ZonaEsqueleto>
  )
}

export function HistorialEsqueleto() {
  return (
    <ZonaEsqueleto label='Cargando historial' className='space-y-5'>
      <Hueso className='h-10 w-full rounded-lg' />
      {[2, 4].map(filas => (
        <div key={filas} className='grid gap-3 md:grid-cols-[8rem_1fr]'>
          <Hueso className='h-5 w-24' />
          <TarjetaEsqueleto className='!py-1'>
            <Filas total={filas} />
          </TarjetaEsqueleto>
        </div>
      ))}
    </ZonaEsqueleto>
  )
}
