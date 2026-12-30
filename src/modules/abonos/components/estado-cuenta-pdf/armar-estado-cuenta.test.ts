import { describe, expect, it, vi } from 'vitest'

import { armarEstadoCuenta, type DatosCuenta } from './armar-estado-cuenta'
import { construirEstadoCuentaHtml } from './estado-cuenta-html'

vi.mock('@/modules/clientes/services/fuentes-pago.service', () => ({
  fuentesPagoService: {},
}))

const abono = (
  monto: number,
  fuente_pago_id = 'ci',
  extra: Partial<DatosCuenta['abonos'][number]> = {}
) => ({
  numero_recibo: 'RYR-2026-1',
  fecha_abono: '2026-05-22T12:00:00+00:00',
  monto,
  metodo_pago: 'Transferencia',
  fuente_pago_id,
  ...extra,
})

const datos = (cambios: Partial<DatosCuenta> = {}): DatosCuenta => ({
  estadoNegociacion: 'Activa',
  valorVivienda: 100,
  cliente: { nombre: 'Ana Ruiz', documento: '123' },
  casa: 'Manzana A, Casa 1',
  proyecto: 'Prueba',
  fuentes: [
    { id: 'ci', tipo: 'Cuota Inicial', monto_aprobado: 30, monto_recibido: 10 },
    {
      id: 'ch',
      tipo: 'Crédito Hipotecario',
      entidad: 'Banco',
      monto_aprobado: 70,
      monto_recibido: 0,
    },
  ],
  abonos: [abono(10)],
  periodos: [],
  ...cambios,
})

describe('armarEstadoCuenta', () => {
  it('separa lo que paga el cliente de lo que gira la entidad', () => {
    const e = armarEstadoCuenta(datos())
    expect(e.cuenta).toMatchObject({ total: 100, abonado: 10, saldo: 90 })
    expect([e.saldoCliente, e.saldoEntidades]).toEqual([20, 70])
  })

  it('la mora se informa aparte y no baja el saldo', () => {
    const e = armarEstadoCuenta(
      datos({ abonos: [abono(12, 'ci', { mora_incluida: 2 })] })
    )
    expect([e.totalPagos, e.mora, e.deMas]).toEqual([12, 2, 0])
    expect(e.cuenta.saldo).toBe(90)
  })

  it('lo pagado por encima de lo pactado se informa aparte', () => {
    const d = datos({ abonos: [abono(35)] })
    d.fuentes[0].monto_recibido = 30
    expect(armarEstadoCuenta(d).deMas).toBe(5)
  })

  it('intereses y excedente explican el total', () => {
    const e = armarEstadoCuenta(
      datos({
        fuentes: [
          {
            id: 'ci',
            tipo: 'Cuota Inicial',
            monto_aprobado: 45,
            monto_recibido: 10,
          },
          {
            id: 'cc',
            tipo: 'Crédito con la Constructora',
            monto_aprobado: 72,
            capital_para_cierre: 60,
          },
        ],
      })
    )
    expect([e.intereses, e.excedente]).toEqual([12, 5])
    expect(e.valorVivienda + e.intereses + e.excedente).toBe(e.cuenta.total)
  })

  it('cuotas: las atrasadas y las seis siguientes', () => {
    const periodos = Array.from({ length: 12 }, (_, i) => ({
      numero_cuota: i + 1,
      fecha_vencimiento: '2026-06-01',
      valor_cuota: 10,
      deficit: i === 0 ? 0 : i === 1 ? 4 : 10,
      estado_periodo: i === 0 ? 'Cubierto' : i < 3 ? 'Atrasado' : 'Futuro',
    }))
    const c = armarEstadoCuenta(datos({ periodos })).cuotas
    expect(c).toMatchObject({
      total: 12,
      pagadas: 1,
      atrasadas: 2,
      valorAtrasado: 14,
      restantes: 3,
    })
    expect(c?.lista).toHaveLength(8)
  })

  it('no emite un documento con cifras que no cuadran', () => {
    expect(() => armarEstadoCuenta(datos({ valorVivienda: 120 }))).toThrow(
      /no cubren/
    )
    expect(() => armarEstadoCuenta(datos({ abonos: [] }))).toThrow(
      /no coincide/
    )
    expect(() => armarEstadoCuenta(datos({ fuentes: [] }))).toThrow(/fuentes/)
    expect(() =>
      armarEstadoCuenta(datos({ estadoNegociacion: 'Cerrada por Renuncia' }))
    ).toThrow(/cerrada/)
  })

  it('el HTML escapa los datos y ordena los pagos por fecha', () => {
    const d = datos({
      cliente: {
        nombre: '<b>Ana</b>',
        tipoDocumento: 'CE',
        documento: '2345678',
      },
      abonos: [
        abono(6, 'ci', { fecha_abono: '2026-07-01', numero_recibo: 'SEG' }),
        abono(4, 'ci', { fecha_abono: '2026-05-01', numero_recibo: 'PRI' }),
      ],
    })
    const html = construirEstadoCuentaHtml({
      datos: armarEstadoCuenta(d),
      logoUrl: '/l.png',
      ahora: new Date('2026-12-30T15:00:00Z'),
    })
    expect(html).not.toContain('<b>Ana')
    expect(html.indexOf('PRI')).toBeLessThan(html.indexOf('SEG'))
    expect(html).toContain('30 de diciembre de 2026, 10:00')
    expect(html).toContain('CE\u00a02.345.678')
  })
})
