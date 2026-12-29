'use client'

import { useEffect } from 'react'

import { logger } from '@/lib/utils/logger'
import { DetalleAviso } from '@/shared/components/detalle'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // Log completo del error
    logger.error('🔴 ERROR EN DETALLE DE VIVIENDA:', {
      message: error.message,
      stack: error.stack,
      digest: error.digest,
      name: error.name,
      fullError: error,
    })

    // También guardarlo en sessionStorage para no perderlo
    try {
      sessionStorage.setItem(
        'last_vivienda_error',
        JSON.stringify({
          message: error.message,
          stack: error.stack,
          timestamp: new Date().toISOString(),
        })
      )
    } catch (e) {
      logger.error('No se pudo guardar error en sessionStorage:', e)
    }
  }, [error])

  return (
    <DetalleAviso
      titulo='No pudimos cargar la vivienda'
      mensaje={error.message || 'Ocurrió un error inesperado.'}
      volver={{ label: 'Volver a viviendas', href: '/viviendas' }}
      onReintentar={reset}
      pila={process.env.NODE_ENV === 'development' ? error.stack : undefined}
    />
  )
}
