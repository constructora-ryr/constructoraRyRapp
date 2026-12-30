/**
 * Arma los datos del estado de cuenta que se le entrega al cliente. Función
 * pura: si las cifras no cuadran lanza un error en vez de emitir un documento
 * equivocado.
 */

import {
  esCreditoConstructora,
  esDesembolsoExterno,
} from '@/shared/constants/fuentes-pago.constants'
import { calcularCierreFinanciero } from '@/shared/hooks/useCierreFinanciero'

import {
  calcularEstadoCuenta,
  type EstadoCuenta,
} from '../../utils/estado-cuenta'

/** Cuotas que se listan además de las atrasadas */
const PROXIMAS_CUOTAS = 6

export interface FuenteCuenta {
  id: string
  tipo: string
  entidad?: string | null
  monto_aprobado: number
  monto_recibido?: number | null
  capital_para_cierre?: number | null
}

export interface AbonoCuenta {
  numero_recibo: string
  fecha_abono: string
  monto: number
  mora_incluida?: number | null
  metodo_pago: string
  numero_referencia?: string | null
  fuente_pago_id: string
}

export interface PeriodoCuenta {
  numero_cuota: number
  fecha_vencimiento: string
  valor_cuota: number
  deficit: number
  estado_periodo: string
}

export interface DatosCuenta {
  estadoNegociacion: string
  valorVivienda: number
  cliente: {
    nombre: string
    /** CC, CE, TI, NIT, PP o PEP */
    tipoDocumento?: string | null
    documento: string
  }
  casa: string
  proyecto: string
  fuentes: FuenteCuenta[]
  /** Solo los vigentes (sin anulados) */
  abonos: AbonoCuenta[]
  /** Plan de cuotas del crédito con la constructora */
  periodos: PeriodoCuenta[]
  devolucion?: { monto: number; fecha: string | null } | null
}

export interface EstadoCuentaCliente {
  cliente: DatosCuenta['cliente']
  casa: string
  proyecto: string
  cuenta: EstadoCuenta
  valorVivienda: number
  intereses: number
  /** Fuentes por encima del valor de la casa: se le devuelve al cliente */
  excedente: number
  devolucion: DatosCuenta['devolucion']
  /** Del saldo: lo que gira el banco, la caja o el gobierno */
  saldoEntidades: number
  saldoCliente: number
  fuentes: {
    nombre: string
    pactado: number
    recibido: number
    falta: number
  }[]
  cuotas: {
    total: number
    pagadas: number
    atrasadas: number
    valorAtrasado: number
    /** Atrasadas y las que siguen */
    lista: PeriodoCuenta[]
    /** Pendientes que no caben en la lista */
    restantes: number
  } | null
  /** Del más antiguo al más reciente */
  pagos: (AbonoCuenta & { concepto: string })[]
  totalPagos: number
  /** Parte de los pagos que fue a intereses de mora: no baja el saldo */
  mora: number
  /** Pagado por encima de lo pactado en una fuente */
  deMas: number
}

const suma = (n: number[]) => n.reduce((a, b) => a + b, 0)

export function armarEstadoCuenta(d: DatosCuenta): EstadoCuentaCliente {
  if (!['Activa', 'Suspendida', 'Completada'].includes(d.estadoNegociacion))
    throw new Error('Esta negociación está cerrada: no tiene estado de cuenta.')

  const cuenta = calcularEstadoCuenta(d.fuentes)
  if (!cuenta)
    throw new Error('La negociación todavía no tiene fuentes de pago.')

  const cierre = calcularCierreFinanciero(d.fuentes, d.valorVivienda)
  if (!cierre.estaBalanceado)
    throw new Error(
      'Las fuentes de pago no cubren el valor de la vivienda y el saldo saldría incompleto. Corrige primero el cierre financiero en Negociación.'
    )

  const nombre = (f?: FuenteCuenta) =>
    f ? [f.tipo, f.entidad].filter(Boolean).join(', ') : 'Pago'
  const porId = new Map(d.fuentes.map(f => [f.id, f]))

  const totalPagos = suma(d.abonos.map(a => a.monto))
  const mora = suma(d.abonos.map(a => a.mora_incluida ?? 0))
  // La fuente se topa en lo pactado: lo demás es dinero por devolver
  const deMas = totalPagos - mora - cuenta.abonado
  if (deMas <= -1 || d.abonos.some(a => !porId.has(a.fuente_pago_id)))
    throw new Error(
      'La lista de pagos no coincide con lo abonado en el sistema. Revisa los abonos antes de enviar el estado de cuenta.'
    )

  const fuentes = d.fuentes.map(f => {
    const recibido = f.monto_recibido ?? 0
    return {
      nombre: nombre(f),
      pactado: f.monto_aprobado,
      recibido,
      falta: Math.max(0, f.monto_aprobado - recibido),
    }
  })
  const saldoEntidades = suma(
    fuentes
      .filter((_, i) => esDesembolsoExterno(d.fuentes[i].tipo))
      .map(f => f.falta)
  )

  const pendientes = d.periodos.filter(p => p.estado_periodo !== 'Cubierto')
  const atrasadas = pendientes.filter(p => p.estado_periodo === 'Atrasado')
  const lista = pendientes.slice(0, atrasadas.length + PROXIMAS_CUOTAS)

  return {
    cliente: d.cliente,
    casa: d.casa,
    proyecto: d.proyecto,
    cuenta,
    valorVivienda: d.valorVivienda,
    intereses: suma(
      d.fuentes
        .filter(f => esCreditoConstructora(f.tipo))
        .map(
          f => f.monto_aprobado - (f.capital_para_cierre ?? f.monto_aprobado)
        )
    ),
    excedente: Math.max(0, -cierre.diferencia),
    devolucion: d.devolucion ?? null,
    saldoEntidades,
    saldoCliente: Math.max(0, cuenta.saldo - saldoEntidades),
    fuentes,
    cuotas: d.periodos.length
      ? {
          total: d.periodos.length,
          pagadas: d.periodos.length - pendientes.length,
          atrasadas: atrasadas.length,
          valorAtrasado: suma(atrasadas.map(p => p.deficit)),
          lista,
          restantes: pendientes.length - lista.length,
        }
      : null,
    pagos: [...d.abonos]
      .sort((a, b) => a.fecha_abono.localeCompare(b.fecha_abono))
      .map(a => ({ ...a, concepto: nombre(porId.get(a.fuente_pago_id)) })),
    totalPagos,
    mora,
    deMas: deMas >= 1 ? deMas : 0,
  }
}
