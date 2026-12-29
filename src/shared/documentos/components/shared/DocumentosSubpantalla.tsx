'use client'

/**
 * Marco de las pantallas secundarias del tab Documentos (subir documento,
 * gestionar categorías): volver, título y el contenido en una tarjeta.
 */

import type { ReactNode } from 'react'

import { ArrowLeft, type LucideIcon } from 'lucide-react'

import {
  SUPERFICIE,
  TITULO_TARJETA,
} from '@/shared/components/detalle/TarjetaDetalle'
import { BotonSecundario } from '@/shared/components/list-page/BotonesEncabezado'
import { cn } from '@/shared/utils/helpers'

interface DocumentosSubpantallaProps {
  icon: LucideIcon
  titulo: string
  descripcion: string
  onVolver: () => void
  children: ReactNode
}

export function DocumentosSubpantalla({
  icon: Icon,
  titulo,
  descripcion,
  onVolver,
  children,
}: DocumentosSubpantallaProps) {
  return (
    <div className={cn(SUPERFICIE, 'overflow-hidden')}>
      <header className='flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-slate-200 p-5 dark:border-slate-700/60 sm:px-6'>
        <Icon
          aria-hidden
          className='h-6 w-6 flex-shrink-0 text-[#c62828] dark:text-red-400'
        />
        <div className='min-w-0 flex-1'>
          <h2 className={TITULO_TARJETA}>{titulo}</h2>
          <p className='text-sm text-slate-600 dark:text-slate-300'>
            {descripcion}
          </p>
        </div>
        <BotonSecundario icon={ArrowLeft} onClick={onVolver}>
          Volver a documentos
        </BotonSecundario>
      </header>
      <div className='p-5 sm:p-6'>{children}</div>
    </div>
  )
}
