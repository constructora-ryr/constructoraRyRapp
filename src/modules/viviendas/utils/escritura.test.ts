import { describe, expect, it } from 'vitest'

import { estadoEscritura } from './escritura'

describe('estadoEscritura', () => {
  it('pagada sin firmar sigue pendiente', () => {
    expect(estadoEscritura({ estado: 'Propietario', escriturada: false })).toBe(
      'pendiente'
    )
  })

  it('firmada aunque no se sepa la fecha', () => {
    expect(estadoEscritura({ estado: 'Propietario', escriturada: true })).toBe(
      'firmada'
    )
    expect(estadoEscritura({ estado: 'Entregada', escriturada: true })).toBe(
      'firmada'
    )
  })

  it('sin dato queda por confirmar, no como firmada', () => {
    expect(estadoEscritura({ estado: 'Propietario', escriturada: null })).toBe(
      'por_confirmar'
    )
    expect(estadoEscritura({ estado: 'Propietario' })).toBe('por_confirmar')
  })
})
