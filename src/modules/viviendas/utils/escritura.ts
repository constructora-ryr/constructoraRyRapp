/**
 * ¿La casa está escriturada? No depende de la fecha (puede no saberse) ni del
 * estado: una casa pagada antes de firmar queda en 'Propietario' sin escritura.
 */

export type EstadoEscritura = 'firmada' | 'por_confirmar' | 'pendiente'

export interface DatosEscritura {
  estado?: string | null
  /** null = casa anterior a este campo, nadie lo ha confirmado */
  escriturada?: boolean | null
}

export function estadoEscritura(vivienda: DatosEscritura): EstadoEscritura {
  if (vivienda.escriturada || vivienda.estado === 'Entregada') return 'firmada'
  return vivienda.escriturada === false ? 'pendiente' : 'por_confirmar'
}
