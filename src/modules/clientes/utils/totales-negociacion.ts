/**
 * Saldo y avance de una negociación — una sola fórmula para la pestaña
 * Negociación, el resumen de Información General y el encabezado del cliente.
 *
 * - Sin intereses: saldo = saldo_pendiente de BD (lo calcula el trigger).
 * - Con crédito con la constructora (intereses): total_abonado de BD topa el
 *   crédito a su capital, así que restarlo del total con intereses dejaría
 *   como deuda los intereses ya pagados. Abonado, saldo y % se calculan con lo
 *   recibido en cada fuente, igual que la página de Abonos.
 * - % pagado sin intereses: el campo de BD si existe; si no, sobre la base.
 */

interface NegociacionTotalesInput {
  saldo_pendiente?: number | null
  porcentaje_pagado?: number | null
}

export interface TotalesNegociacion {
  /** Base de cálculo: total comprometido si hay intereses, si no el valor de la vivienda */
  baseTotal: number
  /** Dinero recibido; con intereses, incluye los que ya se pagaron */
  totalAbonado: number
  saldo: number
  /** 0–100 */
  pctPagado: number
}

export function calcularTotalesNegociacion({
  negociacion,
  valorVivienda,
  totalComprometido,
  interesesTotales,
  totalAbonado: abonadoBD,
  totalRecibido,
}: {
  negociacion: NegociacionTotalesInput
  valorVivienda: number
  totalComprometido: number
  interesesTotales: number
  /** negociaciones.total_abonado (crédito topado a su capital) */
  totalAbonado: number
  /** Suma de monto_recibido de las fuentes */
  totalRecibido: number
}): TotalesNegociacion {
  const conIntereses = interesesTotales > 0
  const baseTotal = conIntereses ? totalComprometido : valorVivienda
  const totalAbonado = conIntereses ? totalRecibido : abonadoBD

  const saldo = conIntereses
    ? Math.max(0, baseTotal - totalAbonado)
    : (negociacion.saldo_pendiente ?? Math.max(0, baseTotal - totalAbonado))

  const pct =
    !conIntereses &&
    negociacion.porcentaje_pagado !== null &&
    negociacion.porcentaje_pagado !== undefined
      ? negociacion.porcentaje_pagado
      : baseTotal > 0
        ? Math.max(0, ((baseTotal - saldo) / baseTotal) * 100)
        : 0

  return { baseTotal, totalAbonado, saldo, pctPagado: Math.min(pct, 100) }
}
