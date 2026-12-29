'use client'

import { motion } from 'framer-motion'
import { Check, ListChecks, Pencil } from 'lucide-react'

import { cn } from '@/lib/utils'
import {
  CabeceraTarjeta,
  SUPERFICIE,
} from '@/shared/components/detalle/TarjetaDetalle'

import { sectionExpandAnim } from './accordion-wizard.animations'
import { ENLACE } from './accordion-wizard.styles'
import type { AccordionWizardSectionProps } from './accordion-wizard.types'
import { AccordionWizardSummary } from './AccordionWizardSummary'

const MARCA =
  'flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg text-sm font-bold tabular-nums'

/**
 * Un paso del asistente:
 * - completed: renglón con visto bueno, resumen y "Editar"
 * - active: tarjeta abierta con la indicación del paso y sus campos
 * - pending: renglón con el número del paso, sin interacción
 *
 * `description`: la primera línea es la indicación; las siguientes (\n), consejos.
 */
export function AccordionWizardSection({
  status,
  stepNumber,
  title,
  description,
  icon,
  fieldCount,
  summaryItems,
  onEdit,
  changeCount,
  children,
}: AccordionWizardSectionProps) {
  if (status === 'completed') {
    return (
      <section
        className={cn(
          SUPERFICIE,
          'flex items-center gap-3 px-4 py-2.5 sm:px-5',
          onEdit && 'cursor-pointer transition-shadow hover:shadow-md'
        )}
        onClick={onEdit}
      >
        <span
          className={cn(
            MARCA,
            'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
          )}
        >
          <Check className='h-4 w-4' strokeWidth={3} aria-label='Completado' />
        </span>
        <div className='min-w-0 flex-1'>
          <div className='flex flex-wrap items-center gap-x-2 gap-y-1'>
            <h2 className='text-sm font-semibold text-slate-900 dark:text-white'>
              {title}
            </h2>
            {changeCount ? (
              <span className='inline-flex items-center rounded-md bg-amber-100 px-1.5 py-0.5 text-xs font-semibold text-amber-900 dark:bg-amber-500/15 dark:text-amber-200'>
                {changeCount} {changeCount === 1 ? 'cambio' : 'cambios'}
              </span>
            ) : null}
          </div>
          {summaryItems ? (
            <AccordionWizardSummary items={summaryItems} />
          ) : null}
        </div>
        {onEdit ? (
          <button
            type='button'
            onClick={e => {
              e.stopPropagation()
              onEdit()
            }}
            className={cn(ENLACE, '-mr-2.5 min-w-10 justify-center')}
            aria-label={`Editar ${title}`}
          >
            <Pencil className='h-4 w-4' aria-hidden />
            <span className='hidden sm:inline'>Editar</span>
          </button>
        ) : null}
      </section>
    )
  }

  if (status === 'active') {
    const [indicacion, ...consejos] = (description ?? '')
      .split('\n')
      .filter(Boolean)
    const todoOpcional = fieldCount?.required === 0 && fieldCount.optional > 0

    return (
      <section className={SUPERFICIE} aria-current='step'>
        <CabeceraTarjeta
          icon={icon ?? ListChecks}
          titulo={title}
          descripcion={indicacion}
          accion={
            todoOpcional ? (
              <span className='rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-700 dark:text-slate-200'>
                Opcional
              </span>
            ) : null
          }
        />
        <motion.div
          key={`paso-${stepNumber}`}
          initial={sectionExpandAnim.initial}
          animate={sectionExpandAnim.animate}
          transition={sectionExpandAnim.transition}
          className='px-4 pb-4 pt-4 sm:px-5 sm:pb-5'
        >
          {consejos.length ? (
            <ul className='mb-4 list-disc space-y-1 pl-4 text-[13px] leading-snug text-slate-600 marker:text-slate-400 dark:text-slate-400'>
              {consejos.map(c => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          ) : null}
          {children}
        </motion.div>
      </section>
    )
  }

  return (
    <section className='flex items-center gap-3 rounded-2xl px-4 py-2 ring-1 ring-slate-200 dark:ring-slate-700/60 sm:px-5'>
      <span
        className={cn(
          MARCA,
          'bg-slate-200/70 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
        )}
      >
        {stepNumber}
      </span>
      <h2 className='text-sm font-medium text-slate-600 dark:text-slate-300'>
        {title}
      </h2>
    </section>
  )
}
