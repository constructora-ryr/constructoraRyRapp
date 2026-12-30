'use client'

/**
 * Pestaña Negociación — orquestador:
 * - Datos y acciones: useNegociacionTab
 * - Saldo y avance: calcularTotalesNegociacion (misma fórmula que Información General)
 * - UI: EtapasNegociacionCard · ValorViviendaCard · PlanDePagosCard · AbonosRecibidosCard
 * - Modales de las acciones (ajuste, descuento, escritura, renuncia, …)
 */

import { useState } from 'react'

import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { useRouter } from 'next/navigation'

import { formatDateForDB, formatDateForInput } from '@/lib/utils/date.utils'
import { formatNombreCompleto } from '@/lib/utils/string.utils'
import {
  AnularDevolucionModal,
  type DevolucionPorAnular,
} from '@/modules/abonos/components/devolucion-excedente/AnularDevolucionModal'
import { RegistrarDevolucionModal } from '@/modules/abonos/components/devolucion-excedente/RegistrarDevolucionModal'
import {
  type PagoExcedente,
  usePagosExcedentes,
} from '@/modules/abonos/hooks/usePagosExcedentes'
import {
  calcularExcedenteFuentes,
  ESTADOS_CON_DEVOLUCION,
} from '@/modules/abonos/utils/devolucion-excedente'
import { clientesKeys } from '@/modules/clientes/hooks/useClientesQuery'
import type { FuentePago } from '@/modules/clientes/services/fuentes-pago.service'
import { negociacionesService } from '@/modules/clientes/services/negociaciones.service'
import type { Cliente } from '@/modules/clientes/types'
import { porcentajeDescuento } from '@/modules/clientes/utils/calculo-valor'
import { calcularTotalesNegociacion } from '@/modules/clientes/utils/totales-negociacion'
import { CuotasCreditoTab } from '@/modules/fuentes-pago/components/CuotasCreditoTab'
import { RegistrarRenunciaModal } from '@/modules/renuncias/components/modals/RegistrarRenunciaModal'
import { usePermisosQuery } from '@/modules/usuarios/hooks/usePermisosQuery'
import { viviendasKeys } from '@/modules/viviendas/hooks/useViviendasQuery'
import { estadoEscritura } from '@/modules/viviendas/utils/escritura'
import { esCreditoConstructora } from '@/shared/constants/fuentes-pago.constants'

import { NegociacionEsqueleto } from '../components/TabsEsqueletos'

import {
  AbonosRecibidosCard,
  AjusteCierreFinancieroModal,
  AvisosPagoDeMas,
  type ComprobanteDevolucion,
  DescuadreFinancieroAlert,
  DescuentoModal,
  EditarActaModal,
  EditarReferenciaModal,
  EtapasNegociacionCard,
  ExcedenteDevolucionBanners,
  HistorialNegociacionModal,
  MarcarEscrituraModal,
  NegociacionCerradaRenuncia,
  PlanDePagosCard,
  SinNegociacion,
  ValorViviendaCard,
  VisorComprobanteDevolucion,
} from './negociacion/components'
import { guardarEntrega } from './negociacion/guardar-entrega'
import { guardarEscritura } from './negociacion/guardar-escritura'
import { LABELS_TIPO_DESCUENTO, useNegociacionTab } from './negociacion/hooks'

interface NegociacionTabProps {
  cliente: Cliente
  onIrADocumentos?: () => void
}

type FuenteEditando = Pick<
  FuentePago,
  'id' | 'tipo' | 'numero_referencia' | 'fecha_acta'
>

export function NegociacionTab({
  cliente,
  onIrADocumentos,
}: NegociacionTabProps) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { esAdmin: esAdminPermisos, puede } = usePermisosQuery()
  const canVerAbonos = esAdminPermisos || puede('abonos', 'ver')
  const canAsignarVivienda =
    esAdminPermisos || puede('negociaciones', 'asignar')
  // La fecha vive en la vivienda: su API exige poder editarla
  const puedeEditarVivienda = esAdminPermisos || puede('viviendas', 'editar')
  const canVerDocumentos =
    esAdminPermisos ||
    (puede('documentos', 'ver') && puede('documentos', 'subir'))

  // ── Estado de la UI (modales y despliegues) ──────────────────────────────
  const [cuotasExpandidas, setCuotasExpandidas] = useState<
    Record<string, boolean>
  >({})
  const [fuenteEditandoActa, setFuenteEditandoActa] =
    useState<FuenteEditando | null>(null)
  const [fuenteEditandoReferencia, setFuenteEditandoReferencia] =
    useState<FuenteEditando | null>(null)
  const [historialNegOpen, setHistorialNegOpen] = useState(false)
  const [modalDevolucionOpen, setModalDevolucionOpen] = useState(false)
  const [pagoPorDevolver, setPagoPorDevolver] = useState<PagoExcedente | null>(
    null
  )
  const [porAnular, setPorAnular] = useState<DevolucionPorAnular | null>(null)
  const [comprobante, setComprobante] = useState<ComprobanteDevolucion | null>(
    null
  )
  const [modalRenunciaOpen, setModalRenunciaOpen] = useState(false)
  const [modalEscriturarOpen, setModalEscriturarOpen] = useState(false)

  const {
    negociacion,
    valorVivienda,
    totalComprometido,
    interesesTotales,
    fuentesPago,
    abonos,
    abonadoCapital,
    totalRecibido,
    diferencia,
    estaBalanceado,
    tiposDisponibles,
    tiposFuentes,
    tiposConfigConEntidad,
    requisitosMap,
    entidadesPorTipoEntidad,
    isLoading,
    isLoadingAbonos,
    isAjustando,
    isAdmin,
    puedeTrasladar,
    puedeRenunciar,
    puedeDescuento,
    puedeEscritura,
    puedeAjustar,
    puedeDevolver,
    totalFuentes,
    modalAjusteOpen,
    openAjuste,
    closeAjuste,
    handleGuardarAjuste,
    modalDescuentoOpen,
    openDescuento,
    closeDescuento,
    isAplicandoDescuento,
    handleAplicarDescuento,
    pendientesPorFuente,
    totalDocsPendientes,
    totalDocsObligatoriosPendientes,
    refetchFuentes,
    refetchNegociaciones,
  } = useNegociacionTab({ cliente })

  const { data: pagosExcedentes = [] } = usePagosExcedentes(negociacion?.id)

  if (isLoading) return <NegociacionEsqueleto />
  if (!negociacion)
    return <SinNegociacion canAsignarVivienda={canAsignarVivienda} />

  if (negociacion.estado === 'Cerrada por Renuncia')
    return (
      <NegociacionCerradaRenuncia
        fechaRenuncia={negociacion.fecha_renuncia_efectiva}
      />
    )

  // Solo se ajusta en estados editables: Completada o Cerrada por Traslado no
  const puedeAjustarAhora =
    puedeAjustar &&
    (negociacion.estado === 'Activa' || negociacion.estado === 'Suspendida')
  const esActiva = negociacion.estado === 'Activa'

  const vivienda = negociacion.vivienda
  const escriturada = !!vivienda && estadoEscritura(vivienda) === 'firmada'
  // Una casa puede terminar de pagarse antes de firmar la escritura
  const puedeMarcarEscritura =
    puedeEscritura &&
    puedeEditarVivienda &&
    !!vivienda &&
    !escriturada &&
    (esActiva || negociacion.estado === 'Completada')
  const descuento = negociacion.descuento_aplicado ?? 0

  const { baseTotal, totalAbonado, saldo } = calcularTotalesNegociacion({
    negociacion,
    valorVivienda,
    totalComprometido,
    interesesTotales,
    totalAbonado: abonadoCapital,
    totalRecibido,
  })
  const { porRecibir } = calcularExcedenteFuentes(fuentesPago, valorVivienda)
  const conDevolucion = ESTADOS_CON_DEVOLUCION.includes(negociacion.estado)
  const datosDevolucion = {
    negociacionId: negociacion.id,
    nombreCliente: formatNombreCompleto(
      `${cliente.nombres} ${cliente.apellidos}`
    ),
    casa: vivienda
      ? `Casa ${vivienda.manzanas?.nombre ?? ''}${vivienda.numero}`
      : undefined,
    fechaMinima: negociacion.fecha_negociacion
      ? formatDateForInput(negociacion.fecha_negociacion)
      : undefined,
  }
  const devuelto = negociacion.excedente_devolucion_estado === 'procesada'
  const rutaExcedente = negociacion.excedente_devolucion_comprobante_url

  const actualizar = async (
    campos: Parameters<typeof negociacionesService.actualizarNegociacion>[1],
    ok: string
  ) => {
    await negociacionesService.actualizarNegociacion(negociacion.id, campos)
    toast.success(ok)
    await refetchNegociaciones()
  }

  // Con la vivienda escriturada, la boleta pasa a pedirse ya
  const refrescarEscritura = () =>
    Promise.all([
      refetchNegociaciones(),
      queryClient.invalidateQueries({
        queryKey: clientesKeys.detail(cliente.id),
      }),
      queryClient.invalidateQueries({ queryKey: viviendasKeys.all }),
    ])

  const guardarFechaEscritura = async (fecha: string) => {
    await guardarEscritura({
      vivienda_id: vivienda?.id,
      fecha_escritura: fecha,
      solo_fecha: true,
    })
    toast.success('Fecha de escritura actualizada')
    await refrescarEscritura()
  }

  const guardarFechaEntrega = async (fecha: string | null) => {
    await guardarEntrega({ vivienda_id: vivienda?.id, fecha })
    toast.success(
      fecha ? 'Fecha de entrega guardada' : 'Fecha de entrega borrada'
    )
    await refrescarEscritura()
  }

  const confirmarSinEscriturar = async () => {
    try {
      await guardarEscritura({ vivienda_id: vivienda?.id, escriturada: false })
      toast.success('Escritura marcada como pendiente')
      await refrescarEscritura()
    } catch (err) {
      toast.error('No se pudo guardar', {
        description: err instanceof Error ? err.message : undefined,
      })
    }
  }

  const creditoExpandido = fuentesPago.find(
    f => esCreditoConstructora(f.tipo) && cuotasExpandidas[f.id]
  )

  const avisos = (
    <>
      {fuentesPago.length > 0 && !estaBalanceado ? (
        <DescuadreFinancieroAlert
          diferencia={diferencia}
          puedeAjustar={puedeAjustarAhora}
          onCorregir={openAjuste}
        />
      ) : null}
      {estaBalanceado || devuelto ? (
        <ExcedenteDevolucionBanners
          diferencia={diferencia}
          estado={negociacion.excedente_devolucion_estado}
          monto={negociacion.excedente_devolucion_monto}
          fecha={negociacion.excedente_devolucion_fecha}
          onVerComprobante={
            rutaExcedente
              ? () =>
                  setComprobante({
                    ruta: rutaExcedente,
                    titulo: 'Excedente devuelto',
                    monto: negociacion.excedente_devolucion_monto ?? 0,
                    fecha: negociacion.excedente_devolucion_fecha,
                    metodo: negociacion.excedente_devolucion_metodo,
                  })
              : undefined
          }
          porRecibir={porRecibir}
          puedeRegistrar={puedeDevolver && conDevolucion}
          onAnular={
            isAdmin && conDevolucion
              ? () =>
                  setPorAnular({
                    negociacionId: negociacion.id,
                    monto: negociacion.excedente_devolucion_monto ?? 0,
                    fecha: negociacion.excedente_devolucion_fecha,
                    metodo: negociacion.excedente_devolucion_metodo,
                  })
              : undefined
          }
          onRegistrar={() => setModalDevolucionOpen(true)}
        />
      ) : null}
      <AvisosPagoDeMas
        pagos={pagosExcedentes}
        puedeRegistrar={isAdmin && conDevolucion}
        onRegistrar={setPagoPorDevolver}
        onVerComprobante={p =>
          setComprobante({
            ruta: p.comprobante_url ?? '',
            titulo: 'Pago de más devuelto',
            monto: p.monto_excedente,
            fecha: p.fecha_procesado,
            metodo: p.metodo_devolucion,
          })
        }
        onAnular={p =>
          setPorAnular({
            negociacionId: negociacion.id,
            pagoExcedenteId: p.id,
            monto: p.monto_excedente,
            fecha: p.fecha_procesado,
            metodo: p.metodo_devolucion,
          })
        }
      />
    </>
  )

  return (
    <div className='space-y-4'>
      <EtapasNegociacionCard
        estado={negociacion.estado}
        vivienda={
          vivienda && negociacion.estado === 'Cerrada por Traslado'
            ? [
                `Casa ${vivienda.manzanas?.nombre ?? ''}${vivienda.numero}`,
                vivienda.manzanas?.proyecto?.nombre ??
                  negociacion.proyecto?.nombre,
              ]
                .filter(Boolean)
                .join(', ')
            : undefined
        }
        fechaPromesa={negociacion.fecha_negociacion ?? null}
        escritura={
          vivienda && negociacion.estado !== 'Cerrada por Traslado'
            ? {
                estado: estadoEscritura(vivienda),
                fecha: vivienda.fecha_entrega ?? null,
              }
            : null
        }
        entrega={
          vivienda && negociacion.estado !== 'Cerrada por Traslado'
            ? { fecha: vivienda.fecha_acta_entrega ?? null }
            : null
        }
        pagoCompleto={{
          hecho: negociacion.estado === 'Completada',
          // El día del último abono (vienen del más reciente al más antiguo).
          // fecha_completada es el día en que se registró en el sistema.
          fecha: isLoadingAbonos
            ? null
            : (abonos[0]?.fecha_abono ?? negociacion.fecha_completada ?? null),
        }}
        puedeEditarPromesa={esAdminPermisos}
        puedeEditarFechaEscritura={puedeEscritura && puedeEditarVivienda}
        puedeEditarEntrega={puedeEditarVivienda}
        onGuardarFechaPromesa={fecha =>
          actualizar(
            { fecha_negociacion: formatDateForDB(fecha) },
            'Fecha de la promesa actualizada'
          )
        }
        onGuardarFechaEscritura={guardarFechaEscritura}
        onGuardarFechaEntrega={guardarFechaEntrega}
        onEscriturar={
          puedeMarcarEscritura ? () => setModalEscriturarOpen(true) : undefined
        }
        onSinEscriturar={
          puedeMarcarEscritura ? () => void confirmarSinEscriturar() : undefined
        }
        onTrasladar={
          // Escriturada o entregada: el servicio de traslados la rechaza
          puedeTrasladar &&
          esActiva &&
          !escriturada &&
          !vivienda?.fecha_acta_entrega
            ? () =>
                router.push(
                  `/clientes/${cliente.id}/traslado-vivienda?negociacion_id=${negociacion.id}&nombre=${encodeURIComponent(`${cliente.nombres} ${cliente.apellidos}`)}`
                )
            : undefined
        }
        onRenunciar={
          puedeRenunciar && (esActiva || negociacion.estado === 'Suspendida')
            ? () => setModalRenunciaOpen(true)
            : undefined
        }
      />

      <ValorViviendaCard
        valorBase={vivienda?.valor_base ?? negociacion.valor_negociado}
        gastosNotariales={vivienda?.gastos_notariales ?? 0}
        recargoEsquinera={
          vivienda?.es_esquinera ? (vivienda?.recargo_esquinera ?? 0) : 0
        }
        valorTotalPagar={valorVivienda}
        intereses={interesesTotales}
        descuento={{
          monto: descuento,
          porcentaje: porcentajeDescuento(descuento, valorVivienda),
          tipo: negociacion.tipo_descuento
            ? (LABELS_TIPO_DESCUENTO[
                negociacion.tipo_descuento as keyof typeof LABELS_TIPO_DESCUENTO
              ] ?? negociacion.tipo_descuento)
            : null,
          motivo: negociacion.motivo_descuento ?? null,
        }}
        valorEscritura={negociacion.valor_escritura_publica ?? 0}
        notas={negociacion.notas ?? null}
        puedeEditarEscritura={puedeEscritura}
        onGuardarEscritura={valor =>
          actualizar(
            { valor_escritura_publica: valor },
            'Valor de escritura actualizado'
          )
        }
        onDescuento={puedeDescuento && esActiva ? openDescuento : undefined}
        excedente={
          diferencia < 0
            ? {
                monto: devuelto
                  ? (negociacion.excedente_devolucion_monto ?? -diferencia)
                  : -diferencia,
                totalFuentes: totalComprometido,
                porDesembolsar: Math.max(0, totalComprometido - totalAbonado),
                devuelto,
                fecha: negociacion.excedente_devolucion_fecha,
              }
            : null
        }
      />

      <PlanDePagosCard
        fuentes={fuentesPago}
        valorVivienda={valorVivienda}
        estaBalanceado={estaBalanceado}
        tiposFuentes={tiposFuentes}
        pendientesPorFuente={pendientesPorFuente}
        totalDocsPendientes={totalDocsPendientes}
        totalDocsObligatoriosPendientes={totalDocsObligatoriosPendientes}
        avisos={avisos}
        cuotas={
          creditoExpandido ? (
            <CuotasCreditoTab
              fuentePagoId={creditoExpandido.id}
              negociacionId={negociacion.id}
              montoFuente={creditoExpandido.monto_aprobado}
              onPagoCuotaRegistrado={() => refetchFuentes()}
              isAdmin={isAdmin}
            />
          ) : null
        }
        cuotasExpandidas={cuotasExpandidas}
        esCredito={esCreditoConstructora}
        onToggleCuotas={id =>
          setCuotasExpandidas(p => ({ ...p, [id]: !p[id] }))
        }
        onEditarActa={esAdminPermisos ? setFuenteEditandoActa : undefined}
        onEditarReferencia={
          esAdminPermisos ? setFuenteEditandoReferencia : undefined
        }
        onHistorial={() => setHistorialNegOpen(true)}
        onAjustar={puedeAjustarAhora ? openAjuste : undefined}
        onIrADocumentos={canVerDocumentos ? onIrADocumentos : undefined}
      />

      <AbonosRecibidosCard
        abonos={abonos}
        isLoading={isLoadingAbonos}
        fuentes={fuentesPago}
        tiposFuentes={tiposFuentes}
        bloqueado={fuentesPago.length > 0 && !estaBalanceado}
        canVerAbonos={canVerAbonos}
        contexto={{
          cliente: {
            id: cliente.id,
            nombres: cliente.nombres,
            apellidos: cliente.apellidos,
            tipo_documento: cliente.tipo_documento,
            numero_documento: cliente.numero_documento,
          },
          negociacion: { id: negociacion.id, estado: negociacion.estado },
          vivienda: {
            id: vivienda?.id ?? '',
            numero: vivienda?.numero ?? '',
            manzana: vivienda?.manzanas?.nombre ?? '',
          },
          proyecto: {
            id: negociacion.proyecto?.id ?? '',
            nombre: negociacion.proyecto?.nombre ?? '',
          },
          financiero: {
            // Con intereses, el abonado los incluye: el total también
            valorTotal: baseTotal,
            totalAbonado,
            saldoPendiente: saldo,
          },
        }}
      />

      {/* ─── Modales ─────────────────────────────────────────────────────── */}
      <HistorialNegociacionModal
        isOpen={historialNegOpen}
        onClose={() => setHistorialNegOpen(false)}
        negociacionId={negociacion.id}
      />

      {puedeAjustarAhora ? (
        <AjusteCierreFinancieroModal
          isOpen={modalAjusteOpen}
          onClose={closeAjuste}
          fuentesPago={fuentesPago}
          valorVivienda={valorVivienda}
          tiposDisponibles={tiposDisponibles}
          tiposConfig={tiposConfigConEntidad}
          requisitosMap={requisitosMap}
          entidadesPorTipoEntidad={entidadesPorTipoEntidad}
          onGuardar={handleGuardarAjuste}
          isGuardando={isAjustando}
        />
      ) : null}

      {puedeDescuento ? (
        <DescuentoModal
          isOpen={modalDescuentoOpen}
          onClose={closeDescuento}
          onGuardar={handleAplicarDescuento}
          isGuardando={isAplicandoDescuento}
          valorTotalPagar={valorVivienda}
          descuentoActual={descuento}
          tipoDescuentoActual={negociacion.tipo_descuento}
          motivoDescuentoActual={negociacion.motivo_descuento}
          esAdmin={esAdminPermisos}
        />
      ) : null}

      {esAdminPermisos && fuenteEditandoReferencia ? (
        <EditarReferenciaModal
          fuenteId={fuenteEditandoReferencia.id}
          tipoFuente={fuenteEditandoReferencia.tipo}
          numeroReferenciaInicial={fuenteEditandoReferencia.numero_referencia}
          onClose={() => setFuenteEditandoReferencia(null)}
          onGuardado={() => refetchFuentes()}
        />
      ) : null}

      {esAdminPermisos && fuenteEditandoActa ? (
        <EditarActaModal
          fuenteId={fuenteEditandoActa.id}
          tipoFuente={fuenteEditandoActa.tipo}
          numeroReferenciaInicial={fuenteEditandoActa.numero_referencia}
          fechaActaInicial={fuenteEditandoActa.fecha_acta}
          onClose={() => setFuenteEditandoActa(null)}
          onGuardado={() => refetchFuentes()}
        />
      ) : null}

      {modalEscriturarOpen && vivienda?.id ? (
        <MarcarEscrituraModal
          viviendaId={vivienda.id}
          viviendaLabel={
            vivienda.manzanas?.nombre
              ? `Manzana ${vivienda.manzanas.nombre} Casa ${vivienda.numero}`
              : 'Vivienda asignada'
          }
          pagada={vivienda.estado === 'Propietario'}
          onClose={() => setModalEscriturarOpen(false)}
          onExitosa={async () => {
            setModalEscriturarOpen(false)
            await refrescarEscritura()
          }}
        />
      ) : null}

      {puedeRenunciar && modalRenunciaOpen ? (
        <RegistrarRenunciaModal
          negociacionId={negociacion.id}
          onClose={() => setModalRenunciaOpen(false)}
          onExitosa={() => {
            setModalRenunciaOpen(false)
            router.push('/renuncias')
          }}
        />
      ) : null}

      {modalDevolucionOpen && diferencia < 0 ? (
        <RegistrarDevolucionModal
          {...datosDevolucion}
          cuenta={{
            entra: { label: 'Suman las fuentes de pago', valor: totalFuentes },
            debia: { label: 'Cuesta la vivienda', valor: valorVivienda },
          }}
          onVerComprobante={c =>
            setComprobante({ ...c, titulo: 'Excedente devuelto' })
          }
          onClose={() => setModalDevolucionOpen(false)}
        />
      ) : null}
      {pagoPorDevolver ? (
        <RegistrarDevolucionModal
          {...datosDevolucion}
          pagoExcedenteId={pagoPorDevolver.id}
          cuenta={{
            entra: { label: 'Pagó', valor: pagoPorDevolver.monto_pagado },
            debia: { label: 'Debía', valor: pagoPorDevolver.monto_esperado },
          }}
          onVerComprobante={c =>
            setComprobante({ ...c, titulo: 'Pago de más devuelto' })
          }
          onClose={() => setPagoPorDevolver(null)}
        />
      ) : null}
      {porAnular ? (
        <AnularDevolucionModal
          devolucion={porAnular}
          nombreCliente={datosDevolucion.nombreCliente}
          onClose={() => setPorAnular(null)}
        />
      ) : null}
      {comprobante ? (
        <VisorComprobanteDevolucion
          comprobante={comprobante}
          onClose={() => setComprobante(null)}
        />
      ) : null}
    </div>
  )
}
