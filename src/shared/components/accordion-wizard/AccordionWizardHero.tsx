/**
 * Encabezado de los asistentes: el mismo panel rojo de los detalles y, al
 * lado, el avance. Es el único lugar donde se dice en qué paso va.
 */

'use client'

import type { LucideIcon } from 'lucide-react'
import { Clock, X } from 'lucide-react'

import Link from 'next/link'

import { cn } from '@/lib/utils'
import {
  EncabezadoDetalle,
  PlacaDetalle,
} from '@/shared/components/detalle/EncabezadoDetalle'

import { CAMPO, ENLACE } from './accordion-wizard.styles'
import { useAsistente } from './asistente-contexto'

interface AccordionWizardHeroProps {
  icon: LucideIcon
  title: string
  subtitle: string
  /** Tiempo estimado (ej: "~2 minutos") */
  estimatedTime?: string
  totalSteps: number
  currentStep: number
}

export function AccordionWizardHero({
  icon: Icon,
  title,
  subtitle,
  estimatedTime,
  totalSteps,
  currentStep,
}: AccordionWizardHeroProps) {
  const { migas, cancelarHref } = useAsistente()
  const paso = Math.min(currentStep, totalSteps)

  return (
    <EncabezadoDetalle
      migas={migas}
      avatar={
        <span className='hidden sm:block'>
          <PlacaDetalle>
            <Icon />
          </PlacaDetalle>
        </span>
      }
      titulo={title}
      datos={<p className='px-2 text-sm leading-snug text-white'>{subtitle}</p>}
    >
      <div className='flex items-center justify-between gap-3'>
        <p className='font-[family-name:var(--font-jakarta)] text-base font-bold tracking-tight text-slate-900 dark:text-white'>
          Paso {paso} de {totalSteps}
        </p>
        {cancelarHref ? (
          <Link href={cancelarHref} className={cn(ENLACE, '-mr-2.5')}>
            <X className='h-4 w-4' aria-hidden />
            Cancelar
          </Link>
        ) : null}
      </div>
      <div
        className='flex gap-1'
        role='progressbar'
        aria-valuemin={1}
        aria-valuemax={totalSteps}
        aria-valuenow={paso}
        aria-label='Avance del formulario'
      >
        {Array.from({ length: totalSteps }, (_, i) => (
          <span
            key={i}
            className={cn(
              'h-1.5 flex-1 rounded-sm transition-colors duration-300',
              i < paso ? 'bg-[#c62828]' : 'bg-slate-200 dark:bg-slate-700'
            )}
          />
        ))}
      </div>
      <p className='flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-slate-600 dark:text-slate-400'>
        {estimatedTime ? (
          <span className='inline-flex items-center gap-1'>
            <Clock className='h-3.5 w-3.5' aria-hidden />
            {estimatedTime}
          </span>
        ) : null}
        <span>
          <span className={cn(CAMPO.obligatorio, 'ml-0')}>*</span> Obligatorio
        </span>
      </p>
    </EncabezadoDetalle>
  )
}
