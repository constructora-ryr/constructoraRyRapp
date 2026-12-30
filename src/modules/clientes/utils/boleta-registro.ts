/**
 * Boleta de registro: ¿ya corresponde pedirla?
 *
 * Solo existe después de escriturar la vivienda, así que hasta entonces se
 * muestra como "Más adelante" y no cuenta como documento faltante.
 * Es solo presentación: la regla que bloquea los desembolsos no cambia
 * (documentos-pendientes.utils.ts).
 */

import {
  estadoEscritura,
  type DatosEscritura,
} from '@/modules/viviendas/utils/escritura'

/** Otros requisitos compartidos que cree el administrador se piden ya mismo */
export function esBoletaRegistro(
  tipoDocumento: string | null | undefined
): boolean {
  return /boleta.*registro/i.test(tipoDocumento ?? '')
}

/** Sin la vivienda, o por confirmar, se pide ya: mejor avisar de más */
export function esParaMasAdelante(
  tipoDocumento: string | null | undefined,
  vivienda: DatosEscritura | null | undefined
): boolean {
  if (!vivienda || !esBoletaRegistro(tipoDocumento)) return false
  return estadoEscritura(vivienda) === 'pendiente'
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
