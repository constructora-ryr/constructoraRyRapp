import { describe, expect, it } from 'vitest'

import type { Manzana } from '../types'

import { calcularInventario, partesInventario } from './inventario'

const manzana = (m: Partial<Manzana>) => m as Manzana

describe('calcularInventario', () => {
  it('cuenta como vendida toda casa que no está disponible', () => {
    const inv = calcularInventario([
      manzana({
        totalViviendas: 10,
        viviendasCreadas: 8,
        viviendasDisponibles: 3,
        viviendasAsignadas: 4,
        viviendasVendidas: 1,
      }),
    ])
    expect(inv).toMatchObject({
      total: 10,
      vendidas: 5,
      asignadas: 4,
      escrituradas: 1,
      porCrear: 2,
      pct: 50,
    })
  })

  it('da lo mismo en la lista (sin asignadas) que en el detalle', () => {
    const base = {
      totalViviendas: 6,
      viviendasCreadas: 6,
      viviendasDisponibles: 2,
    }
    const lista = calcularInventario([manzana(base)])
    const detalle = calcularInventario([
      manzana({ ...base, viviendasAsignadas: 3 }),
    ])
    expect(detalle.pct).toBe(lista.pct)
    expect(detalle.vendidas).toBe(lista.vendidas)
  })

  it('no falla sin manzanas', () => {
    expect(calcularInventario([])).toMatchObject({ total: 0, pct: 0 })
  })
})

describe('partesInventario', () => {
  it('las partes suman el total, detalladas o no', () => {
    const inv = calcularInventario([
      manzana({
        totalViviendas: 9,
        viviendasCreadas: 7,
        viviendasDisponibles: 2,
        viviendasAsignadas: 1,
      }),
    ])
    const suma = (d: boolean) =>
      partesInventario(inv, d).reduce((s, p) => s + p.n, 0)
    expect(suma(false)).toBe(9)
    expect(suma(true)).toBe(9)
  })
})
