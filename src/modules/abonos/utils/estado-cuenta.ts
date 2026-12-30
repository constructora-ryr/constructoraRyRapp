/**
 * Estado de cuenta de una negociación a partir de sus fuentes de pago: la
 * misma regla del encabezado de Abonos (lo pactado, lo recibido y lo que
 * falta, con intereses). Se consulta al emitir el recibo, así un pago recién
 * registrado no se cuenta dos veces.
 */

import { fuentesPagoService } from '@/modules/clientes/services/fuentes-pago.service'

export interface EstadoCuenta {
  total: number
  abonado: number
  saldo: number
  /** 0–100; 100 solo si no queda saldo */
  porcentaje: number
}

export function calcularEstadoCuenta(
  fuentes: { monto_aprobado?: number | null; monto_recibido?: number | null }[]
): EstadoCuenta | null {
  const total = fuentes.reduce((s, f) => s + (f.monto_aprobado ?? 0), 0)
  if (total <= 0) return null
  const abonado = fuentes.reduce((s, f) => s + (f.monto_recibido ?? 0), 0)
  const saldo = Math.max(0, total - abonado)
  return {
    total,
    abonado,
    saldo,
    porcentaje:
      saldo === 0 ? 100 : Math.min(99, Math.floor((abonado / total) * 100)),
  }
}

export async function obtenerEstadoCuenta(
  negociacionId: string
): Promise<EstadoCuenta | null> {
  return calcularEstadoCuenta(
    await fuentesPagoService.obtenerFuentesPagoNegociacion(negociacionId)
  )
}
