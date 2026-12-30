/** Las siglas conocidas (CC, CE, TI, NIT, PEP) se escriben tal cual */
const NOMBRE_TIPO: Record<string, string> = { PP: 'Pasaporte' }

/**
 * Documento del cliente con su tipo: "CC 14.890.678", "CE 2.345.678",
 * "Pasaporte AB1234". El número lleva puntos solo si es numérico. El espacio
 * es irrompible para que el tipo no quede en otra línea.
 */
export function documentoConTipo(
  tipo: string | null | undefined,
  numero: string | null | undefined
): string {
  const etiqueta = tipo ? (NOMBRE_TIPO[tipo] ?? tipo) : 'Documento'
  const n = numero ?? ''
  const valor = /^\d+$/.test(n) ? Number(n).toLocaleString('es-CO') : n
  return `${etiqueta}\u00a0${valor}`
}
