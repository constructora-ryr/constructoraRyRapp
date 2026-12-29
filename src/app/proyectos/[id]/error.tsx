'use client'

import { useEffect } from 'react'

import { errorLog } from '@/lib/utils/logger'
import { DetalleAviso } from '@/shared/components/detalle'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    errorLog('ERROR EN DETALLE DE PROYECTO', error, { digest: error.digest })
  }, [error])

  return (
    <DetalleAviso
      titulo='No pudimos cargar el proyecto'
      mensaje={error.message || 'Ocurrió un error inesperado.'}
      volver={{ label: 'Volver a proyectos', href: '/proyectos' }}
      onReintentar={reset}
      pila={process.env.NODE_ENV === 'development' ? error.stack : undefined}
    />
  )
}
