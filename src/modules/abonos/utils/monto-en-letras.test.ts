import { describe, expect, it } from 'vitest'

import { montoEnLetras } from './monto-en-letras'

describe('montoEnLetras', () => {
  it.each([
    [0, 'Cero pesos'],
    [1, 'Un peso'],
    [100, 'Cien pesos'],
    [1_000, 'Mil pesos'],
    [21_000, 'Veintiún mil pesos'],
    [101_016, 'Ciento un mil dieciséis pesos'],
    [1_000_000, 'Un millón de pesos'],
    [
      1_625_337,
      'Un millón seiscientos veinticinco mil trescientos treinta y siete pesos',
    ],
    [100_000_000, 'Cien millones de pesos'],
    [100_500_000, 'Cien millones quinientos mil pesos'],
    [1_200_000_000, 'Mil doscientos millones de pesos'],
  ])('%i', (monto, texto) => {
    expect(montoEnLetras(monto)).toBe(texto)
  })
})
