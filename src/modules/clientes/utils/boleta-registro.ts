/**
 * Boleta de registro: ¿ya corresponde pedirla?
 *
 * Solo existe después de escriturar la vivienda, así que hasta entonces se
 * muestra como "Más adelante" y no cuenta como documento faltante.
 * Es solo presentación: la regla que bloquea los desembolsos no cambia
 * (documentos-pendientes.utils.ts).
 */

/** "Entregada" la pone "Marcar escriturada"; "Propietario", el pago total */
const ESTADOS_ESCRITURADA = ['Entregada', 'Propietario']

export function estaEscriturada(
  estadoVivienda: string | null | undefined
): boolean {
  return ESTADOS_ESCRITURADA.includes(estadoVivienda ?? '')
}

/** Otros requisitos compartidos que cree el administrador se piden ya mismo */
export function esBoletaRegistro(
  tipoDocumento: string | null | undefined
): boolean {
  return /boleta.*registro/i.test(tipoDocumento ?? '')
}

/** Sin el estado de la vivienda se pide ya: mejor avisar de más que ocultarla */
export function esParaMasAdelante(
  tipoDocumento: string | null | undefined,
  estadoVivienda: string | null | undefined
): boolean {
  if (!estadoVivienda || !esBoletaRegistro(tipoDocumento)) return false
  return !estaEscriturada(estadoVivienda)
}

/** Negociación vigente: activa/suspendida primero, si no la completada */
export function negociacionVigente<T extends { estado: string }>(
  negociaciones: T[] | null | undefined
): T | null {
  return (
    negociaciones?.find(
      n => n.estado === 'Activa' || n.estado === 'Suspendida'
    ) ??
    negociaciones?.find(n => n.estado === 'Completada') ??
    null
  )
}
