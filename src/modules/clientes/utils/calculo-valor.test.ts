import { describe, expect, it } from 'vitest'

import { porcentajeDescuento, terminosDelValor } from './calculo-valor'

const base = {
  valorBase: 123,
  gastosNotariales: 5,
  recargoEsquinera: 0,
  descuento: 13,
  valorTotalPagar: 115,
  intereses: 0,
}
const resumen = (d: typeof base) =>
  terminosDelValor(d).map(t => `${t.signo}${t.valor} ${t.id}`)

describe('terminosDelValor', () => {
  it('base + gastos − descuento = total', () => {
    expect(resumen(base)).toEqual([
      '123 base',
      '+5 gastos',
      '−13 descuento',
      '=115 total',
    ])
  })

  it('con intereses agrega el total con intereses', () => {
    expect(resumen({ ...base, intereses: 2 }).slice(-3)).toEqual([
      '=115 total',
      '+2 intereses',
      '=117 totalConIntereses',
    ])
  })

  it('muestra la diferencia si la cuenta no da', () => {
    expect(resumen({ ...base, valorTotalPagar: 110 })).toContain('−5 ajuste')
  })

  it('sin gastos ni ajustes solo queda el total', () => {
    expect(
      resumen({
        ...base,
        gastosNotariales: 0,
        descuento: 0,
        valorTotalPagar: 123,
      })
    ).toEqual(['123 total'])
  })
})

describe('porcentajeDescuento', () => {
  it('se calcula sobre el valor antes del descuento', () => {
    expect(porcentajeDescuento(13_000_000, 115_000_000)).toBeCloseTo(10.16, 2)
    expect(porcentajeDescuento(0, 115_000_000)).toBe(0)
  })
})
