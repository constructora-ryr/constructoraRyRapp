import { describe, expect, it } from 'vitest'

import { esParaMasAdelante, negociacionVigente } from './boleta-registro'

describe('esParaMasAdelante', () => {
  it('la boleta espera mientras la vivienda no esté escriturada', () => {
    expect(esParaMasAdelante('Boleta de Registro', 'Asignada')).toBe(true)
  })

  it('la boleta se pide con la vivienda escriturada o pagada', () => {
    expect(esParaMasAdelante('Boleta de Registro', 'Entregada')).toBe(false)
    expect(esParaMasAdelante('Boleta de Registro', 'Propietario')).toBe(false)
  })

  it('sin el estado de la vivienda se pide ya', () => {
    expect(esParaMasAdelante('Boleta de Registro', undefined)).toBe(false)
  })

  it('los demás documentos nunca esperan', () => {
    expect(esParaMasAdelante('Carta de Aprobación', 'Asignada')).toBe(false)
    expect(esParaMasAdelante(null, 'Asignada')).toBe(false)
  })
})

describe('negociacionVigente', () => {
  it('prefiere la activa sobre la completada y omite las cerradas', () => {
    const cerrada = { estado: 'Cerrada por Renuncia' }
    const completada = { estado: 'Completada' }
    const activa = { estado: 'Activa' }
    expect(negociacionVigente([cerrada, completada, activa])).toBe(activa)
    expect(negociacionVigente([cerrada, completada])).toBe(completada)
    expect(negociacionVigente([cerrada])).toBeNull()
    expect(negociacionVigente(undefined)).toBeNull()
  })
})
