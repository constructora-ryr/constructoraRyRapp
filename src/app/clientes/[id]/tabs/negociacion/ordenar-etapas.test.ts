import { describe, expect, it } from 'vitest'

import { ordenarEtapas } from './ordenar-etapas'

const etapa = (id: string, hecha: boolean, fecha: string | null = null) => ({
  id,
  hecha,
  fecha,
})
const orden = (etapas: ReturnType<typeof etapa>[]) =>
  ordenarEtapas(etapas).map(e => e.id)

describe('ordenarEtapas', () => {
  it('muestra la entrega antes o después del pago según la fecha', () => {
    const con = (entrega: string) =>
      orden([
        etapa('promesa', true, '2026-01-10T12:00:00'),
        etapa('escritura', true, '2026-03-01T12:00:00'),
        etapa('entrega', true, entrega),
        etapa('pago', true, '2026-06-01'),
      ])
    expect(con('2026-04-01')).toEqual([
      'promesa',
      'escritura',
      'entrega',
      'pago',
    ])
    expect(con('2026-07-01')).toEqual([
      'promesa',
      'escritura',
      'pago',
      'entrega',
    ])
  })

  it('deja al final lo pendiente, en su orden', () => {
    expect(
      orden([
        etapa('promesa', true, '2026-01-10'),
        etapa('escritura', false),
        etapa('entrega', true, '2026-02-01'),
        etapa('pago', false),
      ])
    ).toEqual(['promesa', 'entrega', 'escritura', 'pago'])
  })

  it('una hecha sin fecha sigue a la que la precede', () => {
    expect(
      orden([
        etapa('promesa', true, '2026-01-10'),
        etapa('escritura', true),
        etapa('entrega', true, '2026-02-01'),
        etapa('pago', true, '2026-01-20'),
      ])
    ).toEqual(['promesa', 'escritura', 'pago', 'entrega'])
  })

  it('el mismo día respeta el orden habitual', () => {
    expect(
      orden([
        etapa('escritura', true, '2026-02-01T12:00:00'),
        etapa('entrega', true, '2026-02-01'),
      ])
    ).toEqual(['escritura', 'entrega'])
  })
})
