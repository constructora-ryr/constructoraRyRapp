'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { RefreshCw, X } from 'lucide-react'

import { type ModuleName } from '@/shared/config/module-themes'

import { getRestaurarDocumentoModalStyles } from './RestaurarDocumentoModal.styles'

interface RestaurarDocumentoModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  documentoTitulo: string
  moduleName?: ModuleName
  procesando?: boolean
}

export function RestaurarDocumentoModal({
  isOpen,
  onClose,
  onConfirm,
  documentoTitulo,
  procesando = false,
}: RestaurarDocumentoModalProps) {
  const styles = getRestaurarDocumentoModalStyles()

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <div className={styles.overlay.container}>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className={styles.overlay.backdrop}
          onClick={onClose}
        />

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ type: 'spring', duration: 0.3 }}
          className={styles.modal.container}
        >
          {/* Header */}
          <div className={styles.header.container}>
            <div className={styles.header.content}>
              <RefreshCw className={styles.header.icon} />
              <h2 className={styles.header.title}>Restaurar documento</h2>
            </div>
            <button
              type='button'
              onClick={onClose}
              disabled={procesando}
              className={styles.header.closeButton}
            >
              <X className='h-5 w-5' />
            </button>
          </div>

          {/* Content */}
          <div className={styles.content.container}>
            <p className='break-words text-[15px] font-bold text-slate-900 dark:text-white'>
              {documentoTitulo}
            </p>
            <p className='text-sm leading-relaxed text-slate-700 dark:text-slate-300'>
              Volverá a estar activo y visible en la pestaña “Activos”. Puedes
              archivarlo de nuevo cuando lo necesites.
            </p>
          </div>

          {/* Footer con acciones */}
          <div className={styles.footer.container}>
            <button
              type='button'
              onClick={onClose}
              disabled={procesando}
              className={styles.footer.cancelButton}
            >
              Cancelar
            </button>
            <button
              type='button'
              onClick={onConfirm}
              disabled={procesando}
              className={styles.footer.confirmButton}
            >
              {procesando ? (
                <>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{
                      duration: 1,
                      repeat: Infinity,
                      ease: 'linear',
                    }}
                  >
                    <RefreshCw className='h-4 w-4' />
                  </motion.div>
                  Restaurando...
                </>
              ) : (
                <>
                  <RefreshCw className='h-4 w-4' />
                  Restaurar
                </>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
