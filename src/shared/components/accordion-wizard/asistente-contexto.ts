import { createContext, useContext } from 'react'

/** Lo que el layout le pasa al encabezado para armar la ruta y "Cancelar" */
export const AsistenteContexto = createContext<{
  migas: { label: string; href: string }[]
  cancelarHref?: string
}>({ migas: [] })

export const useAsistente = () => useContext(AsistenteContexto)
