'use client'

import { useMemo } from 'react'

import type { AccordionWizardLayoutProps } from './accordion-wizard.types'
import { AccordionWizardSubmitOverlay } from './AccordionWizardSubmitOverlay'
import { AsistenteContexto } from './asistente-contexto'

/**
 * Página de un asistente: ancho de lectura, los pasos uno debajo de otro y
 * el aviso mientras se guarda. La ruta y "Cancelar" los pinta el encabezado.
 */
export function AccordionWizardLayout({
  breadcrumbs,
  children,
  isSubmitting,
  submitLoadingLabel,
  cancelHref,
}: AccordionWizardLayoutProps) {
  const contexto = useMemo(() => {
    const migas = breadcrumbs.flatMap(b =>
      b.href ? [{ label: b.label, href: b.href }] : []
    )
    return { migas, cancelarHref: cancelHref ?? migas.at(-1)?.href }
  }, [breadcrumbs, cancelHref])

  return (
    <AsistenteContexto.Provider value={contexto}>
      <div className='min-h-screen bg-slate-50 dark:bg-slate-900'>
        <div className='mx-auto max-w-3xl space-y-3 px-3 py-4 sm:px-6 sm:py-6'>
          {children}
        </div>
        <AccordionWizardSubmitOverlay
          isVisible={!!isSubmitting}
          label={submitLoadingLabel}
        />
      </div>
    </AsistenteContexto.Provider>
  )
}
