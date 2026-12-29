'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { AlertTriangle, CheckCircle, Info, Loader2, Trash2 } from 'lucide-react'
import { createPortal } from 'react-dom'

import { cn } from '@/shared/utils/helpers'

export type ConfirmacionVariant = 'danger' | 'warning' | 'info' | 'success'

interface ConfirmacionModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  variant?: ConfirmacionVariant
  title: string
  message: string | React.ReactNode
  confirmText?: string
  cancelText?: string
  isLoading?: boolean
  loadingText?: string
}

const variantConfig = {
  danger: {
    Icon: Trash2,
    iconCls: 'text-[#c62828] dark:text-red-400',
    confirmCls: 'bg-[#c62828] text-white hover:bg-[#a81f22]',
  },
  warning: {
    Icon: AlertTriangle,
    iconCls: 'text-amber-600 dark:text-amber-400',
    confirmCls: 'bg-amber-500 text-zinc-950 hover:bg-amber-400',
  },
  info: {
    Icon: Info,
    iconCls: 'text-slate-500 dark:text-slate-300',
    confirmCls:
      'bg-zinc-900 text-white hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-slate-200',
  },
  success: {
    Icon: CheckCircle,
    iconCls: 'text-emerald-600 dark:text-emerald-400',
    confirmCls: 'bg-emerald-700 text-white hover:bg-emerald-800',
  },
}

const BOTON =
  'flex min-h-11 items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c62828] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:focus-visible:ring-offset-slate-900'

export function ConfirmacionModal({
  isOpen,
  onClose,
  onConfirm,
  variant = 'danger',
  title,
  message,
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  isLoading = false,
  loadingText = 'Procesando...',
}: ConfirmacionModalProps) {
  const { Icon, iconCls, confirmCls } = variantConfig[variant]

  const modalContent = (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={e => {
              e.stopPropagation()
              if (!isLoading) onClose()
            }}
            className='fixed inset-0 z-[10100] bg-slate-950/70'
          />

          {/* stopPropagation evita que los clics suban al componente padre */}
          <div
            className='fixed inset-0 z-[10100] flex items-center justify-center p-4'
            onClick={e => {
              e.stopPropagation()
              if (e.target === e.currentTarget && !isLoading) onClose()
            }}
          >
            <motion.div
              role='alertdialog'
              aria-modal='true'
              aria-label={title}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className='flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700'
            >
              <div className='overflow-y-auto p-6'>
                <h2 className='flex items-start gap-3 font-[family-name:var(--font-jakarta)] text-lg font-bold leading-snug text-slate-900 dark:text-white'>
                  <Icon
                    aria-hidden
                    className={cn('mt-0.5 h-5 w-5 flex-shrink-0', iconCls)}
                  />
                  {title}
                </h2>
                <div className='mt-3 text-[15px] leading-relaxed text-slate-600 dark:text-slate-300'>
                  {typeof message === 'string' ? (
                    <p className='whitespace-pre-line'>{message}</p>
                  ) : (
                    message
                  )}
                </div>
              </div>

              <div className='flex flex-col-reverse gap-2 px-6 pb-6 sm:flex-row sm:justify-end'>
                <button
                  type='button'
                  onClick={onClose}
                  disabled={isLoading}
                  className={cn(
                    BOTON,
                    'text-slate-700 ring-1 ring-inset ring-slate-300 hover:bg-slate-100 dark:text-slate-200 dark:ring-slate-600 dark:hover:bg-slate-800'
                  )}
                >
                  {cancelText}
                </button>
                <button
                  type='button'
                  onClick={onConfirm}
                  disabled={isLoading}
                  className={cn(BOTON, confirmCls)}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className='h-4 w-4 animate-spin' />
                      {loadingText}
                    </>
                  ) : (
                    confirmText
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  )

  return createPortal(modalContent, document.body)
}
