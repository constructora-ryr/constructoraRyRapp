/** Confirmación breve tras guardar, antes de salir del formulario. */

'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { Check } from 'lucide-react'

interface AccordionWizardSuccessProps {
  isVisible: boolean
  /** Ej: "¡Cliente creado!" */
  title: string
  subtitle?: string
}

export function AccordionWizardSuccess({
  isVisible,
  title,
  subtitle,
}: AccordionWizardSuccessProps) {
  return (
    <AnimatePresence>
      {isVisible ? (
        <motion.div
          role='status'
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className='fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/50 p-4'
        >
          <motion.div
            initial={{ scale: 0.95, y: 8 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 24 }}
            className='w-full max-w-xs rounded-2xl bg-white p-6 text-center shadow-2xl dark:bg-slate-800'
          >
            <span className='mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600 text-white'>
              <Check className='h-6 w-6' strokeWidth={3} aria-hidden />
            </span>
            <h2 className='mt-4 font-[family-name:var(--font-jakarta)] text-xl font-bold tracking-tight text-slate-900 dark:text-white'>
              {title}
            </h2>
            {subtitle ? (
              <p className='mt-1 text-sm text-slate-600 dark:text-slate-400'>
                {subtitle}
              </p>
            ) : null}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
