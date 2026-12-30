import { describe, expect, it } from 'vitest'

import { momentoEmision } from '../components/documento-imprimible/base'

import { documentoConTipo } from './documento-cliente'

describe('documentoConTipo', () => {
  it('usa el tipo real de cada cliente', () => {
    expect(documentoConTipo('CC', '14890678')).toBe('CC\u00a014.890.678')
    expect(documentoConTipo('CE', '2345678')).toBe('CE\u00a02.345.678')
    expect(documentoConTipo('PP', 'AB1234')).toBe('Pasaporte\u00a0AB1234')
  })

  it('sin tipo no inventa que es una cédula', () => {
    expect(documentoConTipo(null, '123')).toBe('Documento\u00a0123')
  })
})

describe('momentoEmision', () => {
  it('da la hora de Colombia con segundos', () => {
    const { hoy, hora } = momentoEmision(new Date('2026-12-31T02:07:05Z'))
    expect(hoy).toBe('30 de diciembre de 2026')
    expect(hora.replace(/\s/g, ' ')).toBe('9:07:05 p. m.')
  })
})
