'use client'

import { ArrowLeft, ArrowRight, Check, Info, Loader2 } from 'lucide-react'

import { cn } from '@/lib/utils'

import { AVISO, BOTONES } from './accordion-wizard.styles'
import type { AccordionWizardNavigationProps } from './accordion-wizard.types'

/** Atrás / Siguiente (o guardar, en el último paso) */
export function AccordionWizardNavigation({
  isFirst,
  isLast,
  isSubmitting,
  isValidating,
  submitLabel = 'Crear',
  disableSubmit,
  disableSubmitMessage,
  onBack,
  onNext,
  onSubmit,
}: AccordionWizardNavigationProps) {
  const busy = isSubmitting || isValidating
  const sinCambios = isLast && disableSubmit && !busy

  return (
    <div className='mt-5 space-y-3 border-t border-slate-200 pt-4 dark:border-slate-700/60'>
      {sinCambios ? (
        <p className={AVISO.gris}>
          <Info className='mt-px h-4 w-4 flex-shrink-0' aria-hidden />
          {disableSubmitMessage || 'No se han detectado cambios para guardar.'}
        </p>
      ) : null}

      <div className='flex items-center gap-2'>
        {!isFirst ? (
          <button
            type='button'
            onClick={onBack}
            disabled={busy}
            className={BOTONES.secundario}
          >
            <ArrowLeft className='h-4 w-4' aria-hidden />
            Atrás
          </button>
        ) : null}

        <button
          type='button'
          onClick={isLast ? onSubmit : onNext}
          disabled={busy || (isLast && disableSubmit)}
          className={cn(
            BOTONES.principal,
            'flex-1 sm:ml-auto sm:min-w-36 sm:flex-none'
          )}
        >
          {busy ? (
            <>
              <Loader2 className='h-4 w-4 animate-spin' aria-hidden />
              {isSubmitting ? 'Guardando…' : 'Verificando…'}
            </>
          ) : isLast ? (
            <>
              <Check className='h-4 w-4' aria-hidden />
              {submitLabel}
            </>
          ) : (
            <>
              Siguiente
              <ArrowRight className='h-4 w-4' aria-hidden />
            </>
          )}
        </button>
      </div>
    </div>
  )
}
