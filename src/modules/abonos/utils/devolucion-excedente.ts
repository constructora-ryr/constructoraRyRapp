/**
 * Reglas de las devoluciones de dinero a un cliente que conserva su casa.
 * Las usan la pantalla y el servidor, para que digan lo mismo. Hay dos casos:
 * - Excedente de las fuentes: suman más de lo que cuesta la vivienda. Se
 *   devuelve solo cuando ya se recibió todo el dinero.
 * - Pago de más: el cliente abonó por encima de su saldo. Ese dinero ya entró.
 */

export const METODOS_DEVOLUCION = [
  'Transferencia bancaria',
  'Efectivo',
  'Cheque',
  'Otro',
] as const
export type MetodoDevolucion = (typeof METODOS_DEVOLUCION)[number]

export const MOTIVOS_ANULAR_DEVOLUCION = [
  'El dinero no se ha devuelto',
  'Fecha o método equivocado',
  'Comprobante equivocado',
  'Otro',
] as const
export type MotivoAnularDevolucion = (typeof MOTIVOS_ANULAR_DEVOLUCION)[number]

/** Con la negociación cerrada, el dinero se maneja en la renuncia o traslado */
export const ESTADOS_CON_DEVOLUCION = ['Activa', 'Suspendida', 'Completada']

interface FuenteDevolucion {
  monto_aprobado: number
  monto_recibido?: number | null
  capital_para_cierre?: number | null
}

export function calcularExcedenteFuentes(
  fuentes: FuenteDevolucion[],
  valorVivienda: number
): { totalFuentes: number; excedente: number; porRecibir: number } {
  const totalFuentes = fuentes.reduce(
    (s, f) => s + (f.capital_para_cierre ?? f.monto_aprobado ?? 0),
    0
  )
  return {
    totalFuentes,
    excedente:
      valorVivienda > 0 ? Math.max(0, totalFuentes - valorVivienda) : 0,
    porRecibir: fuentes.reduce(
      (s, f) =>
        s + Math.max(0, (f.monto_aprobado ?? 0) - (f.monto_recibido ?? 0)),
      0
    ),
  }
}

export const rutaComprobanteDevolucion = (path: string) =>
  `/api/negociaciones/comprobante-devolucion?path=${encodeURIComponent(path)}`
