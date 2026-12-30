import { describe, expect, it } from 'vitest'

import { esDesembolsoExterno } from './fuentes-pago.constants'

describe('esDesembolsoExterno', () => {
  it.each([
    'Crédito Hipotecario',
    'Subsidio Mi Casa Ya',
    'Subsidio Caja Compensación',
    'Subsidio Caja de Compensación',
    'subsidio_caja_compensacion',
  ])('%s bloquea la renuncia y el traslado', tipo => {
    expect(esDesembolsoExterno(tipo)).toBe(true)
  })

  it.each(['Cuota Inicial', 'Crédito con la Constructora', null])(
    '%s no los bloquea',
    tipo => {
      expect(esDesembolsoExterno(tipo)).toBe(false)
    }
  )
})
