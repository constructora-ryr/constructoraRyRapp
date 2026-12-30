import type {
  AlertaDevolucionItem,
  DashboardStatsData,
} from '../hooks/useDashboardStats'

interface Grupo {
  total: number
  monto: number
}

export interface ResumenDevoluciones {
  /** Se pueden pagar hoy: excedentes con todo recibido, pagos de más y renuncias */
  listas: Grupo & { items: AlertaDevolucionItem[] }
  /** Aún falta recibir dinero de las fuentes de pago */
  enEspera: Grupo & { items: AlertaDevolucionItem[] }
  /** Casos que no caben en la lista del dashboard */
  ocultos: number
}

/** Menos de un peso por recibir es redondeo (misma regla de Negociación) */
const estaEnEspera = (d: AlertaDevolucionItem) => (d.porRecibir ?? 0) >= 1

/**
 * Separa lo que ya se puede devolver de lo que espera dinero. Con la función
 * v4 en la BD no llega la separación y todo cuenta como listo, igual que antes.
 */
export function resumirDevoluciones(
  alertas: DashboardStatsData['alertas']
): ResumenDevoluciones {
  const d = alertas.devolucionesPendientes
  const renuncias = alertas.renunciasPendientes
  const items = d?.items ?? []
  const listas = d?.listas ?? { total: d?.total ?? 0, monto: d?.monto ?? 0 }
  const enEspera = d?.enEspera ?? { total: 0, monto: 0 }

  return {
    listas: {
      total: listas.total + renuncias.total,
      monto: listas.monto + renuncias.monto,
      items: items.filter(i => !estaEnEspera(i)),
    },
    enEspera: { ...enEspera, items: items.filter(estaEnEspera) },
    ocultos: (d?.total ?? 0) - items.length,
  }
}
