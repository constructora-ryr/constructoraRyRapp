import type { Manzana } from '../types'

export interface Inventario {
  /** Lo planeado, o lo creado si hay más */
  total: number
  creadas: number
  /** Creadas que ya no están disponibles (asignadas + escrituradas) */
  vendidas: number
  asignadas: number
  /** Escrituradas o saldadas */
  escrituradas: number
  disponibles: number
  porCrear: number
  /** Vendidas sobre el total, 0-100 */
  pct: number
}

/**
 * Conteos de viviendas de una o varias manzanas. "Vendida" = no disponible,
 * la misma regla en la lista, el detalle y el filtro de viviendas.
 */
export function calcularInventario(manzanas: Manzana[]): Inventario {
  const suma = (valor: (m: Manzana) => number | undefined) =>
    manzanas.reduce((s, m) => s + (valor(m) ?? 0), 0)

  const creadas = suma(m => m.viviendasCreadas)
  const disponibles = suma(m => m.viviendasDisponibles)
  const asignadas = suma(m => m.viviendasAsignadas)
  const total = manzanas.reduce(
    (s, m) => s + Math.max(m.totalViviendas || 0, m.viviendasCreadas ?? 0),
    0
  )
  const vendidas = Math.max(0, creadas - disponibles)
  return {
    total,
    creadas,
    vendidas,
    asignadas,
    escrituradas: Math.max(0, vendidas - asignadas),
    disponibles,
    porCrear: Math.max(0, total - creadas),
    pct: total > 0 ? Math.round((vendidas / total) * 100) : 0,
  }
}

export interface ParteInventario {
  id: 'vendidas' | 'escrituradas' | 'asignadas' | 'disponibles' | 'porCrear'
  label: string
  n: number
  /** Clase bg-… para la barra y las casitas */
  color: string
}

/** Partes del inventario en orden; `detallado` separa las vendidas en dos */
export function partesInventario(
  inv: Inventario,
  detallado = false
): ParteInventario[] {
  const uno = (n: number, singular: string, plural: string) =>
    n === 1 ? singular : plural
  const vendidas: ParteInventario[] = detallado
    ? [
        {
          id: 'escrituradas',
          label: uno(
            inv.escrituradas,
            'escriturada o pagada',
            'escrituradas o pagadas'
          ),
          n: inv.escrituradas,
          color: 'bg-zinc-900 dark:bg-white',
        },
        {
          id: 'asignadas',
          label: uno(inv.asignadas, 'asignada', 'asignadas'),
          n: inv.asignadas,
          color: 'bg-blue-500',
        },
      ]
    : [
        {
          id: 'vendidas',
          label: uno(inv.vendidas, 'vendida', 'vendidas'),
          n: inv.vendidas,
          color: 'bg-zinc-900 dark:bg-white',
        },
      ]
  return [
    ...vendidas,
    {
      id: 'disponibles',
      label: uno(inv.disponibles, 'disponible', 'disponibles'),
      n: inv.disponibles,
      color: 'bg-emerald-500',
    },
    {
      id: 'porCrear',
      label: 'por crear',
      n: inv.porCrear,
      color: 'bg-slate-300 dark:bg-slate-600',
    },
  ]
}
