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
    errorLog('ERROR EN DETALLE DE CLIENTE', error, { digest: error.digest })
  }, [error])

  return (
    <DetalleAviso
      titulo='No pudimos cargar el cliente'
      mensaje={error.message || 'Ocurrió un error inesperado.'}
      volver={{ label: 'Volver a clientes', href: '/clientes' }}
      onReintentar={reset}
      pila={process.env.NODE_ENV === 'development' ? error.stack : undefined}
    />
  )
}
