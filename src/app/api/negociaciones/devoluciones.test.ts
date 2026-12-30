import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { NextRequest } from 'next/server'

import { PATCH } from './anular-devolucion-excedente/route'
import { POST } from './procesar-devolucion-excedente/route'

type Fila = Record<string, unknown>

const m = vi.hoisted(() => ({
  tablas: {} as Record<string, Record<string, unknown> | null>,
  escrituras: [] as { tabla: string; op: string; valores: unknown }[],
  borrados: [] as string[],
  /** Filas que devuelve el update condicionado */
  actualizadas: [{ id: 'x' }] as unknown[],
  esAdmin: true,
}))

vi.mock('@/lib/supabase/server-route', () => ({
  createRouteClient: async () => ({
    auth: {
      getUser: async () => ({
        data: { user: { id: 'u1', email: 'prueba@example.com' } },
        error: null,
      }),
    },
  }),
}))
vi.mock('@/lib/auth/server', () => ({
  isAdmin: async () => m.esAdmin,
  getServerPermissions: async () => ({ canEdit: true, isAdmin: m.esAdmin }),
}))
vi.mock('@/lib/supabase/admin', () => ({
  adminComo: () => ({
    storage: {
      from: () => ({
        upload: async () => ({ error: null }),
        remove: async (r: string[]) => m.borrados.push(...r),
      }),
    },
    from: (tabla: string) => {
      let op = 'select'
      const q: Record<string, unknown> = {}
      for (const f of ['select', 'eq', 'or']) q[f] = () => q
      for (const f of ['insert', 'update', 'delete'])
        q[f] = (valores: unknown) => {
          op = f
          m.escrituras.push({ tabla, op, valores })
          return q
        }
      q.maybeSingle = async () => ({ data: m.tablas[tabla] ?? null })
      q.single = async () => ({ data: { id: 'doc' }, error: null })
      q.then = (ok: (r: unknown) => unknown) =>
        ok({ data: op === 'update' ? m.actualizadas : null, error: null })
      return q
    },
  }),
}))

const fuente = (aprobado: number, recibido: number) => ({
  monto_aprobado: aprobado,
  monto_recibido: recibido,
  capital_para_cierre: null,
  estado: 'Activa',
})
const negociacion = (cambios: Fila = {}) => ({
  id: 'n1',
  cliente_id: 'c1',
  estado: 'Completada',
  valor_total_pagar: 100,
  excedente_devolucion_estado: null,
  fuentes_pago: [fuente(106, 106)],
  viviendas: null,
  ...cambios,
})

const registrar = (cambios: Record<string, string> = {}) => {
  const datos = new FormData()
  const campos = {
    negociacion_id: 'n1',
    monto: '6',
    fecha: '2026-01-15',
    metodo: 'Efectivo',
    ...cambios,
  }
  Object.entries(campos).forEach(([k, v]) => datos.append(k, v))
  const archivo = new File(['x'], 'soporte.pdf', { type: 'application/pdf' })
  archivo.arrayBuffer = async () => new ArrayBuffer(1)
  datos.append('comprobante', archivo)
  return POST({ formData: async () => datos } as unknown as NextRequest)
}
const anular = (cuerpo: Fila) =>
  PATCH({
    json: async () => ({ negociacion_id: 'n1', ...cuerpo }),
  } as unknown as NextRequest)

const escrito = (tabla: string, op = 'update') =>
  m.escrituras.find(e => e.tabla === tabla && e.op === op)?.valores

beforeEach(() => {
  m.tablas = { negociaciones: negociacion() }
  m.escrituras = []
  m.borrados = []
  m.actualizadas = [{ id: 'x' }]
  m.esAdmin = true
})

describe('registrar una devolución', () => {
  it('se registra cuando ya se recibió todo', async () => {
    expect((await registrar()).status).toBe(200)
    expect(escrito('negociaciones')).toMatchObject({
      excedente_devolucion_estado: 'procesada',
      excedente_devolucion_monto: 6,
      excedente_devolucion_fecha: '2026-01-15',
    })
    expect(escrito('audit_log', 'insert')).toMatchObject({
      modulo: 'excedente_devolucion_procesada',
    })
  })

  it('no deja devolver si falta dinero por recibir', async () => {
    m.tablas.negociaciones = negociacion({
      fuentes_pago: [fuente(56, 56), fuente(50, 0)],
    })
    const res = await registrar()
    expect(res.status).toBe(409)
    expect((await res.json()).error).toContain('por recibir')
    expect(m.escrituras).toEqual([])
  })

  it('rechaza otro monto, fecha futura y negociación cerrada', async () => {
    expect((await registrar({ monto: '9' })).status).toBe(409)
    expect((await registrar({ fecha: '2999-01-01' })).status).toBe(400)
    m.tablas.negociaciones = negociacion({ estado: 'Cerrada por Renuncia' })
    expect((await registrar()).status).toBe(409)
    expect(m.escrituras).toEqual([])
  })

  it('si otra persona la registró primero, no deja archivos sueltos', async () => {
    m.actualizadas = []
    expect((await registrar()).status).toBe(409)
    expect(m.borrados).toHaveLength(1)
    expect(escrito('audit_log', 'insert')).toBeUndefined()
  })

  it('un pago de más se devuelve aunque falten otras fuentes', async () => {
    m.tablas = {
      negociaciones: negociacion({ fuentes_pago: [fuente(100, 20)] }),
      pagos_excedentes: { estado: 'pendiente', monto_excedente: 3 },
    }
    const res = await registrar({ pago_excedente_id: 'p1', monto: '3' })
    expect(res.status).toBe(200)
    // Mediodía UTC: en Colombia es el mismo día
    expect(escrito('pagos_excedentes')).toMatchObject({
      estado: 'procesado',
      fecha_procesado: '2026-01-15T12:00:00Z',
    })
    expect(escrito('negociaciones')).toBeUndefined()

    m.esAdmin = false
    expect(
      (await registrar({ pago_excedente_id: 'p1', monto: '3' })).status
    ).toBe(403)
  })
})

describe('anular una devolución', () => {
  const motivo_categoria = 'Comprobante equivocado'
  beforeEach(() => {
    m.tablas.negociaciones = negociacion({
      excedente_devolucion_estado: 'procesada',
      excedente_devolucion_monto: 6,
      excedente_devolucion_comprobante_url: 'c1/x.pdf',
    })
  })

  it('vuelve a quedar pendiente y conserva el rastro', async () => {
    expect((await anular({ motivo_categoria })).status).toBe(200)
    expect(escrito('negociaciones')).toMatchObject({
      excedente_devolucion_estado: null,
      excedente_devolucion_monto: null,
    })
    expect(escrito('documentos_cliente')).toMatchObject({
      titulo: expect.stringContaining('ANULADA'),
    })
    expect(escrito('documentos_cliente', 'delete')).toBeUndefined()
    expect(escrito('audit_log', 'insert')).toMatchObject({
      modulo: 'excedente_devolucion_anulada',
      metadata: { monto_devuelto: 6, motivo_categoria },
    })
  })

  it('exige administrador, motivo y una devolución registrada', async () => {
    expect((await anular({})).status).toBe(400)
    expect((await anular({ motivo_categoria: 'Otro' })).status).toBe(400)
    m.tablas.negociaciones = negociacion()
    expect((await anular({ motivo_categoria })).status).toBe(409)
    m.esAdmin = false
    expect((await anular({ motivo_categoria })).status).toBe(403)
    expect(m.escrituras).toEqual([])
  })
})
