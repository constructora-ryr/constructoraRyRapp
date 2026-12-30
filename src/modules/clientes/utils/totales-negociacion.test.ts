import { describe, expect, it } from 'vitest'

import { calcularTotalesNegociacion } from './totales-negociacion'

describe('calcularTotalesNegociacion', () => {
  it('sin intereses usa saldo y % de la BD', () => {
    const r = calcularTotalesNegociacion({
      negociacion: { saldo_pendiente: 36_705_000, porcentaje_pagado: 69.9 },
      valorVivienda: 122_000_000,
      totalComprometido: 128_000_000,
      interesesTotales: 0,
      totalAbonado: 85_295_000,
      totalRecibido: 85_295_000,
    })
    expect(r).toEqual({
      baseTotal: 122_000_000,
      totalAbonado: 85_295_000,
      saldo: 36_705_000,
      pctPagado: 69.9,
    })
  })

  it('con intereses recalcula el saldo sobre el total comprometido', () => {
    const r = calcularTotalesNegociacion({
      negociacion: { saldo_pendiente: 10, porcentaje_pagado: null },
      valorVivienda: 100,
      totalComprometido: 120,
      interesesTotales: 20,
      totalAbonado: 30,
      totalRecibido: 30,
    })
    expect(r.baseTotal).toBe(120)
    expect(r.saldo).toBe(90)
    expect(r.pctPagado).toBe(25)
  })

  it('los intereses ya pagados no quedan como deuda', () => {
    // Crédito de 200 + 10 de intereses pagado completo; falta el hipotecario
    const r = calcularTotalesNegociacion({
      negociacion: { saldo_pendiente: 700, porcentaje_pagado: 30 },
      valorVivienda: 1000,
      totalComprometido: 1010,
      interesesTotales: 10,
      totalAbonado: 300, // BD: crédito topado a su capital
      totalRecibido: 310,
    })
    expect(r.totalAbonado).toBe(310)
    expect(r.saldo).toBe(700)
    expect(r.pctPagado).toBeCloseTo(30.69, 2)
  })

  it('con el capital cubierto pero intereses por pagar no está al 100 %', () => {
    const r = calcularTotalesNegociacion({
      negociacion: { saldo_pendiente: 10, porcentaje_pagado: 100 },
      valorVivienda: 1000,
      totalComprometido: 1010,
      interesesTotales: 10,
      totalAbonado: 1000,
      totalRecibido: 1000,
    })
    expect(r.saldo).toBe(10)
    expect(r.pctPagado).toBeLessThan(100)
  })

  it('nunca da saldo negativo ni avance mayor a 100', () => {
    const r = calcularTotalesNegociacion({
      negociacion: { saldo_pendiente: null, porcentaje_pagado: 104 },
      valorVivienda: 100,
      totalComprometido: 100,
      interesesTotales: 0,
      totalAbonado: 150,
      totalRecibido: 150,
    })
    expect(r.saldo).toBe(0)
    expect(r.pctPagado).toBe(100)
  })
})
