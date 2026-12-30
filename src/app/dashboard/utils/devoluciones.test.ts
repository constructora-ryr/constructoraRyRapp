import { describe, expect, it } from 'vitest'

import type { AlertaDevolucionItem } from '../hooks/useDashboardStats'

import { resumirDevoluciones } from './devoluciones'

const item = (
  refId: string,
  monto: number,
  porRecibir?: number
): AlertaDevolucionItem => ({
  refId,
  origen: 'excedente_fuentes',
  clienteId: refId,
  cliente: null,
  vivienda: null,
  monto,
  porRecibir,
})

describe('resumirDevoluciones', () => {
  it('separa lo listo de lo que espera dinero y suma las renuncias a lo listo', () => {
    const r = resumirDevoluciones({
      devolucionesPendientes: {
        total: 3,
        monto: 600,
        listas: { total: 1, monto: 100 },
        enEspera: { total: 2, monto: 500 },
        items: [item('a', 100, 0), item('b', 300, 5000)],
      },
      renunciasPendientes: { total: 1, monto: 50 },
    })
    expect(r.listas).toMatchObject({ total: 2, monto: 150 })
    expect(r.listas.items.map(i => i.refId)).toEqual(['a'])
    expect(r.enEspera).toMatchObject({ total: 2, monto: 500 })
    expect(r.enEspera.items.map(i => i.refId)).toEqual(['b'])
    expect(r.ocultos).toBe(1)
  })

  it('con la función anterior de la BD todo cuenta como listo', () => {
    const r = resumirDevoluciones({
      devolucionesPendientes: { total: 1, monto: 100, items: [item('a', 100)] },
      renunciasPendientes: { total: 0, monto: 0 },
    })
    expect(r.listas).toMatchObject({ total: 1, monto: 100 })
    expect(r.enEspera).toMatchObject({ total: 0, monto: 0, items: [] })
  })

  it('un resto de centavos no deja el caso en espera', () => {
    const r = resumirDevoluciones({
      devolucionesPendientes: {
        total: 1,
        monto: 100,
        items: [item('a', 100, 0.4)],
      },
      renunciasPendientes: { total: 0, monto: 0 },
    })
    expect(r.listas.items).toHaveLength(1)
  })
})
