import { describe, expect, it, vi } from 'vitest'

import { calcularEstadoCuenta } from './estado-cuenta'

vi.mock('@/modules/clientes/services/fuentes-pago.service', () => ({
  fuentesPagoService: {},
}))

describe('calcularEstadoCuenta', () => {
  it('pagado por completo: abonado igual al total, sin saldo', () => {
    expect(
      calcularEstadoCuenta([
        { monto_aprobado: 15, monto_recibido: 15 },
        { monto_aprobado: 100, monto_recibido: 100 },
      ])
    ).toEqual({ total: 115, abonado: 115, saldo: 0, porcentaje: 100 })
  })

  it('no llega a 100 % si queda saldo', () => {
    expect(
      calcularEstadoCuenta([{ monto_aprobado: 1000, monto_recibido: 999 }])
        ?.porcentaje
    ).toBe(99)
  })

  it('sin fuentes no hay estado de cuenta', () => {
    expect(calcularEstadoCuenta([])).toBeNull()
  })
})
