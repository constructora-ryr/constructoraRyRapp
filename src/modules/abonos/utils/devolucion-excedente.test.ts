import { describe, expect, it } from 'vitest'

import { detectarTipoEvento } from '@/modules/clientes/utils/humanizador-tipos'

import { calcularExcedenteFuentes } from './devolucion-excedente'

describe('calcularExcedenteFuentes', () => {
  it('con un desembolso pendiente dice cuánto falta por recibir', () => {
    expect(
      calcularExcedenteFuentes(
        [
          { monto_aprobado: 80, monto_recibido: 80 },
          { monto_aprobado: 48, monto_recibido: 0 },
        ],
        122
      )
    ).toEqual({ totalFuentes: 128, excedente: 6, porRecibir: 48 })
  })

  it('los intereses del crédito no son excedente', () => {
    expect(
      calcularExcedenteFuentes(
        [
          {
            monto_aprobado: 130,
            monto_recibido: 130,
            capital_para_cierre: 100,
          },
        ],
        100
      )
    ).toEqual({ totalFuentes: 100, excedente: 0, porRecibir: 0 })
  })

  it('lo recibido de más en una fuente no tapa lo que falta en otra', () => {
    const r = calcularExcedenteFuentes(
      [
        { monto_aprobado: 50, monto_recibido: 60 },
        { monto_aprobado: 60, monto_recibido: 50 },
      ],
      100
    )
    expect(r.porRecibir).toBe(10)
  })
})

describe('historial de devoluciones', () => {
  const evento = (modulo: string) =>
    detectarTipoEvento({
      tabla: 'negociaciones',
      accion: 'UPDATE',
      modulo,
    } as Parameters<typeof detectarTipoEvento>[0])

  it('reconoce la devolución y su anulación', () => {
    expect(evento('excedente_devolucion_procesada')).toBe(
      'excedente_devolucion_procesada'
    )
    expect(evento('excedente_devolucion_anulada')).toBe(
      'excedente_devolucion_anulada'
    )
    expect(evento('negociaciones')).toBe('negociacion_actualizada')
  })
})
