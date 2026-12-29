'use client'

import { useCallback, useState } from 'react'

/**
 * "Registrar otro": al cambiar la clave, el asistente se monta de nuevo con
 * el formulario vacío y en el paso 1.
 */
export function useReinicioAsistente() {
  const [clave, setClave] = useState(0)
  const reiniciar = useCallback(() => {
    setClave(n => n + 1)
    document.querySelector('main')?.scrollTo({ top: 0 })
  }, [])
  return { clave, reiniciar }
}
