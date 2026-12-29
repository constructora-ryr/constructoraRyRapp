/**
 * Ubicación en modo edición: proyecto, manzana y número no se pueden cambiar.
 */

'use client'

import { Building2, Home, Lock, MapPin } from 'lucide-react'

import { AVISO } from '@/shared/components/accordion-wizard'
import { FichaIcono } from '@/shared/components/detalle'

import type { Vivienda } from '../../types'

export function UbicacionSoloLectura({
  vivienda,
}: {
  vivienda: Vivienda | null
}) {
  const datos = [
    {
      icon: Building2,
      etiqueta: 'Proyecto',
      valor: vivienda?.manzanas?.proyectos?.nombre ?? '—',
    },
    {
      icon: MapPin,
      etiqueta: 'Manzana',
      valor: vivienda?.manzanas?.nombre ?? '—',
    },
    {
      icon: Home,
      etiqueta: 'Casa',
      valor: vivienda?.numero ?? '—',
    },
  ]

  return (
    <div className='space-y-4'>
      <p className={AVISO.gris}>
        <Lock className='mt-px h-4 w-4 flex-shrink-0' aria-hidden />
        La ubicación no se puede modificar. Para otra ubicación, crea una
        vivienda nueva.
      </p>
      <dl className='grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-3'>
        {datos.map(({ icon, etiqueta, valor }) => (
          <div key={etiqueta} className='flex items-center gap-3'>
            <FichaIcono icon={icon} />
            <div className='min-w-0'>
              <dt className='text-[13px] leading-snug text-slate-600 dark:text-slate-400'>
                {etiqueta}
              </dt>
              <dd className='break-words text-sm font-semibold text-slate-900 dark:text-white'>
                {valor}
              </dd>
            </div>
          </div>
        ))}
      </dl>
    </div>
  )
}
