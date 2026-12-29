/** Aviso que cubre el formulario mientras se guarda. */

'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { Loader2 } from 'lucide-react'

interface AccordionWizardSubmitOverlayProps {
  isVisible: boolean
  /** Texto principal (ej: "Creando proyecto…") */
  label?: string
  subtitle?: string
}

export function AccordionWizardSubmitOverlay({
  isVisible,
  label = 'Guardando…',
  subtitle = 'Puede tardar unos segundos',
}: AccordionWizardSubmitOverlayProps) {
  return (
    <AnimatePresence>
      {isVisible ? (
        <motion.div
          key='submit-overlay'
          role='status'
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className='fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/50 p-4'
        >
          <div className='flex w-full max-w-xs items-center gap-4 rounded-2xl bg-white p-5 shadow-2xl dark:bg-slate-800'>
            <Loader2
              className='h-7 w-7 flex-shrink-0 animate-spin text-[#c62828] dark:text-red-400'
              aria-hidden
            />
            <div className='min-w-0'>
              <p className='font-[family-name:var(--font-jakarta)] text-base font-bold tracking-tight text-slate-900 dark:text-white'>
                {label}
              </p>
              <p className='mt-0.5 text-[13px] text-slate-600 dark:text-slate-400'>
                {subtitle}
              </p>
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
