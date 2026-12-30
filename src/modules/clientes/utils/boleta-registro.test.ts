import { describe, expect, it } from 'vitest'

import { esParaMasAdelante, negociacionVigente } from './boleta-registro'

const sinFirmar = { estado: 'Asignada', escriturada: false }

describe('esParaMasAdelante', () => {
  it('la boleta espera mientras la vivienda no esté escriturada', () => {
    expect(esParaMasAdelante('Boleta de Registro', sinFirmar)).toBe(true)
  })

  it('la boleta espera aunque la casa esté pagada, si no se ha firmado', () => {
    const pagada = { estado: 'Propietario', escriturada: false }
    expect(esParaMasAdelante('Boleta de Registro', pagada)).toBe(true)
  })

  it('la boleta se pide con la casa escriturada o por confirmar', () => {
    const firmada = { estado: 'Entregada', escriturada: true }
    const porConfirmar = { estado: 'Propietario', escriturada: null }
    expect(esParaMasAdelante('Boleta de Registro', firmada)).toBe(false)
    expect(esParaMasAdelante('Boleta de Registro', porConfirmar)).toBe(false)
  })

  it('sin el estado de la vivienda se pide ya', () => {
    expect(esParaMasAdelante('Boleta de Registro', undefined)).toBe(false)
  })

  it('los demás documentos nunca esperan', () => {
    expect(esParaMasAdelante('Carta de Aprobación', sinFirmar)).toBe(false)
    expect(esParaMasAdelante(null, sinFirmar)).toBe(false)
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
