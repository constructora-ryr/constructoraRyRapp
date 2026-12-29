/**
 * Skeleton de la lista de documentos (Clientes, Proyectos, Viviendas):
 * pestañas y acciones, carpetas, filtros y tabla.
 */

import { Hueso, ZonaEsqueleto } from '@/shared/components/carga'
import { SUPERFICIE } from '@/shared/components/detalle/TarjetaDetalle'
import { cn } from '@/shared/utils/helpers'

const ANCHOS = ['w-3/4', 'w-1/2', 'w-2/3', 'w-3/5', 'w-1/2', 'w-2/3']

export function DocumentosListaEsqueleto() {
  return (
    <ZonaEsqueleto label='Cargando documentos' className='space-y-5'>
      <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
        <Hueso className='h-10 w-56 rounded-lg' />
        <div className='flex gap-2'>
          <Hueso className='h-10 w-32 rounded-lg' />
          <Hueso className='h-10 w-44 rounded-lg' />
        </div>
      </div>

      <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-4'>
        {[0, 1, 2, 3].map(i => (
          <Hueso
            key={i}
            className={cn('h-[4.25rem] rounded-xl', i > 1 && 'hidden sm:block')}
          />
        ))}
      </div>

      <Hueso className='h-10 w-full rounded-lg' />

      <div className={cn(SUPERFICIE, 'overflow-hidden')}>
        <div className='hidden h-11 bg-zinc-900 md:block' />
        <div className='divide-y divide-slate-200 dark:divide-slate-700/60'>
          {ANCHOS.map((ancho, i) => (
            <div key={i} className='flex items-center gap-4 px-4 py-3.5'>
              <Hueso className='h-10 w-10 flex-shrink-0 rounded-lg' />
              <div className='min-w-0 flex-1'>
                <Hueso className={cn('h-4', ancho)} />
              </div>
              <Hueso className='hidden h-4 w-32 md:block' />
              <Hueso className='hidden h-4 w-28 lg:block' />
              <Hueso className='hidden h-4 w-20 lg:block' />
            </div>
          ))}
        </div>
      </div>
    </ZonaEsqueleto>
  )
}
