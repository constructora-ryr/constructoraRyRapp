/**
 * Servicio de Traslado de Vivienda
 *
 * Gestiona el proceso de trasladar un cliente de una vivienda a otra,
 * cerrando la negociación vieja y creando una nueva con los abonos trasladados.
 *
 * Reglas de negocio:
 * 1. Negociación debe estar 'Activa'
 * 2. Sin desembolsos externos (hipotecario, subsidios)
 * 3. Vivienda actual sin entregar (acta) ni escriturar
 * 4. Sin escritura firmada
 * 5. Vivienda destino 'Disponible'
 * 6. Cliente no en proceso de renuncia
 * 7. Fuentes internas con abonos obligatorias en destino con monto >= abonado
 */

import { supabase } from '@/lib/supabase/client'
import type { Json } from '@/lib/supabase/database.types'
import { logger } from '@/lib/utils/logger'
import { fuenteParaRpc } from '@/modules/clientes/services/negociaciones.service'
import type { FuentePago, Negociacion } from '@/modules/clientes/types'
import { estadoEscritura } from '@/modules/viviendas/utils/escritura'
import {
  esCreditoConstructora,
  esDesembolsoExterno,
} from '@/shared/constants/fuentes-pago.constants'

// ── Tipos ───────────────────────────────────────────

export interface FuenteTrasladoDTO {
  tipo: string
  monto_aprobado: number
  capital_para_cierre?: number
  entidad?: string
  numero_referencia?: string
  permite_multiples_abonos?: boolean
  parametrosCredito?: {
    capital: number
    tasaMensual: number
    numCuotas: number
    fechaInicio: Date | string
    tasaMoraDiaria?: number
  }
}

export interface TrasladoViviendaDTO {
  negociacion_origen_id: string
  vivienda_destino_id: string
  fuentes_pago: FuenteTrasladoDTO[]
  motivo: string
  autorizado_por: string
}

/** Lo que devuelve la RPC trasladar_vivienda */
interface ResultadoTraslado {
  negociacion_nueva_id: string
  vivienda_origen_id: string
  abonos_trasladados: number
  monto_trasladado: number
  valor_anterior: number
  valor_nuevo: number
}

export interface FuenteConAbonos extends FuentePago {
  abonos_count: number
  es_externa: boolean
  bloquea_traslado: boolean
  /** Parámetros del crédito con la constructora (si aplica) */
  parametrosCredito?: {
    capital: number
    tasaMensual: number
    numCuotas: number
    fechaInicio: string
    tasaMoraDiaria: number
  } | null
}

export interface ValidacionTraslado {
  valido: boolean
  errores: string[]
  fuentesConAbonos: FuenteConAbonos[]
  negociacion: Negociacion | null
}

// ── Service ─────────────────────────────────────────

class TrasladoViviendaService {
  /**
   * Validar si una negociación puede ser trasladada.
   * Retorna errores detallados y las fuentes con abonos para la UI.
   */
  async validarTraslado(
    negociacionId: string,
    clienteId: string
  ): Promise<ValidacionTraslado> {
    const errores: string[] = []

    // 1. Cargar negociación con vivienda y fuentes
    const { data: negociacion, error: errorNeg } = await supabase
      .from('negociaciones')
      .select(
        `
        *,
        viviendas!negociaciones_vivienda_id_fkey(id, estado, numero, escriturada, fecha_acta_entrega, manzanas(nombre, proyectos(id, nombre))),
        fuentes_pago(*)
      `
      )
      .eq('id', negociacionId)
      .single()

    if (errorNeg || !negociacion) {
      logger.error('Error cargando negociación para traslado:', {
        negociacionId,
        errorNeg,
      })
      return {
        valido: false,
        errores: [
          `No se encontró la negociación: ${errorNeg?.message ?? 'sin datos'}`,
        ],
        fuentesConAbonos: [],
        negociacion: null,
      }
    }

    // Regla 1: Estado Activa
    if (negociacion.estado !== 'Activa') {
      errores.push(
        `La negociación debe estar en estado "Activa" (actualmente: "${negociacion.estado}")`
      )
    }

    // Regla 3: vivienda sin entregar ni escriturar
    const vivienda = negociacion.viviendas as unknown as {
      id: string
      estado: string
      escriturada: boolean | null
      fecha_acta_entrega: string | null
    } | null
    if (vivienda?.fecha_acta_entrega) {
      errores.push('La vivienda actual ya fue entregada al cliente')
    } else if (
      vivienda &&
      (vivienda.estado === 'Propietario' ||
        estadoEscritura(vivienda) === 'firmada')
    ) {
      errores.push('La vivienda actual ya está escriturada o pagada')
    }

    // Regla 6: Cliente no en renuncia
    const { data: cliente } = await supabase
      .from('clientes')
      .select('estado')
      .eq('id', clienteId)
      .single()

    if (
      cliente?.estado === 'En Proceso de Renuncia' ||
      cliente?.estado === 'Renunció'
    ) {
      errores.push(
        `El cliente está en estado "${cliente.estado}" y no se puede trasladar`
      )
    }

    // Regla 4: Sin escritura firmada
    const { data: escritura } = await supabase
      .from('documentos_cliente')
      .select('id')
      .eq('cliente_id', clienteId)
      .eq('tipo_documento', 'escritura_vivienda')
      .limit(1)
      .maybeSingle()

    if (escritura) {
      errores.push(
        'Ya existe una escritura firmada vinculada — no se puede trasladar'
      )
    }

    // Analizar fuentes
    const fuentes = (negociacion.fuentes_pago ?? []) as unknown as FuentePago[]
    const fuentesConInfo: FuenteConAbonos[] = []

    for (const fuente of fuentes) {
      if (fuente.estado !== 'Activa') continue

      const esExterna = esDesembolsoExterno(fuente.tipo)
      const tieneDesembolso = (fuente.monto_recibido ?? 0) > 0

      // Contar abonos activos
      const { count: abonosCount } = await supabase
        .from('abonos_historial')
        .select('id', { count: 'exact', head: true })
        .eq('fuente_pago_id', fuente.id)
        .eq('estado', 'Activo')

      const bloqueaTraslado = esExterna && tieneDesembolso

      // Regla 2: Fuentes externas con desembolso bloquean
      if (bloqueaTraslado) {
        errores.push(
          `La fuente "${fuente.tipo}" (${fuente.entidad ?? ''}) tiene desembolso de $${(fuente.monto_recibido ?? 0).toLocaleString('es-CO')} — no se puede trasladar`
        )
      }

      // Cargar parámetros del crédito con la constructora (para pre-configurar el formulario)
      let parametrosCredito: FuenteConAbonos['parametrosCredito'] = null
      if (!esExterna && esCreditoConstructora(fuente.tipo)) {
        const { data: creditoBD } = await supabase
          .from('creditos_constructora')
          .select(
            'capital, tasa_mensual, num_cuotas, fecha_inicio, tasa_mora_diaria'
          )
          .eq('fuente_pago_id', fuente.id)
          .order('version_actual', { ascending: false })
          .limit(1)
          .maybeSingle()

        if (creditoBD) {
          parametrosCredito = {
            capital: creditoBD.capital,
            tasaMensual: creditoBD.tasa_mensual,
            numCuotas: creditoBD.num_cuotas,
            fechaInicio: creditoBD.fecha_inicio,
            tasaMoraDiaria: creditoBD.tasa_mora_diaria ?? 0.001,
          }
        }
      }

      fuentesConInfo.push({
        ...fuente,
        abonos_count: abonosCount ?? 0,
        es_externa: esExterna,
        bloquea_traslado: bloqueaTraslado,
        parametrosCredito,
      })
    }

    return {
      valido: errores.length === 0,
      errores,
      fuentesConAbonos: fuentesConInfo,
      negociacion: negociacion as unknown as Negociacion,
    }
  }

  /**
   * Ejecuta el traslado en una sola transacción (RPC trasladar_vivienda):
   * crea la nueva negociación con sus fuentes y crédito, pasa los abonos,
   * cierra la anterior y actualiza ambas viviendas. La base de datos vuelve a
   * comprobar todas las reglas; si algo falla no queda nada a medias.
   */
  async ejecutarTraslado(
    dto: TrasladoViviendaDTO,
    clienteId: string
  ): Promise<{ negociacionNuevaId: string }> {
    const { data, error } = await supabase.rpc('trasladar_vivienda', {
      p_payload: {
        negociacion_origen_id: dto.negociacion_origen_id,
        vivienda_destino_id: dto.vivienda_destino_id,
        motivo: dto.motivo,
        autorizado_por: dto.autorizado_por,
        fuentes: dto.fuentes_pago.map(fuenteParaRpc),
      } as unknown as Json,
    })

    if (error) {
      logger.error('Error trasladando vivienda:', error)
      throw new Error(error.message)
    }

    const resultado = data as unknown as ResultadoTraslado
    await this.registrarAuditoria(dto, clienteId, resultado)

    return { negociacionNuevaId: resultado.negociacion_nueva_id }
  }

  /**
   * Evento legible para el historial del cliente. No es crítico: el cambio en
   * cada tabla ya lo registran los triggers de la base de datos.
   */
  private async registrarAuditoria(
    dto: TrasladoViviendaDTO,
    clienteId: string,
    r: ResultadoTraslado
  ) {
    try {
      const [{ data: viviendas }, { auditService }] = await Promise.all([
        supabase
          .from('viviendas')
          .select('id, numero, manzanas(nombre, proyectos(nombre))')
          .in('id', [r.vivienda_origen_id, dto.vivienda_destino_id]),
        import('@/services/audit.service'),
      ])
      const ubicacion = (id: string) => {
        const v = viviendas?.find(x => x.id === id)
        const manzana = v?.manzanas as unknown as {
          nombre?: string
          proyectos?: { nombre?: string }
        } | null
        return {
          numero: v?.numero ?? null,
          manzana: manzana?.nombre ?? null,
          proyecto: manzana?.proyectos?.nombre ?? null,
        }
      }
      const origen = ubicacion(r.vivienda_origen_id)
      const destino = ubicacion(dto.vivienda_destino_id)

      await auditService.registrarAccion({
        tabla: 'negociaciones',
        accion: 'CREATE',
        registroId: r.negociacion_nueva_id,
        modulo: 'negociaciones',
        datosNuevos: {
          id: r.negociacion_nueva_id,
          cliente_id: clienteId,
          vivienda_id: dto.vivienda_destino_id,
          valor_total_pagar: r.valor_nuevo,
          negociacion_origen_id: dto.negociacion_origen_id,
          motivo_traslado: dto.motivo,
          autorizado_por: dto.autorizado_por,
        },
        metadata: {
          // cliente_id: sin él, el historial del cliente no muestra el evento
          cliente_id: clienteId,
          tipo: 'TRASLADO_VIVIENDA',
          negociacion_origen_id: dto.negociacion_origen_id,
          negociacion_nueva_id: r.negociacion_nueva_id,
          vivienda_origen_id: r.vivienda_origen_id,
          vivienda_origen_numero: origen.numero,
          vivienda_origen_manzana: origen.manzana,
          vivienda_origen_proyecto: origen.proyecto,
          vivienda_destino_id: dto.vivienda_destino_id,
          vivienda_destino_numero: destino.numero,
          vivienda_destino_manzana: destino.manzana,
          vivienda_destino_proyecto: destino.proyecto,
          motivo: dto.motivo,
          autorizado_por: dto.autorizado_por,
          valor_anterior: r.valor_anterior,
          valor_nuevo: r.valor_nuevo,
          abonos_trasladados: r.abonos_trasladados,
          monto_abonos_trasladados: r.monto_trasladado,
          fuentes_pago_destino: dto.fuentes_pago.map(f => ({
            tipo: f.tipo,
            monto_aprobado: f.monto_aprobado,
            entidad: f.entidad ?? null,
            numero_referencia: f.numero_referencia ?? null,
          })),
        },
      })
    } catch (auditError) {
      logger.error('Error en auditoría (no bloquea):', auditError)
    }
  }
}

export const trasladoViviendaService = new TrasladoViviendaService()
