'use client'

/**
 * Orquestador del detalle de cliente.
 * - Datos y pestaña activa: useClienteDetalle
 * - Permisos: useClienteDetallePermisos
 * - Encabezado, pestañas y estados de carga: componentes en ./components
 * - Pestañas pesadas con carga diferida; las visitadas quedan montadas
 */

import { useCallback, useEffect, useState } from 'react'

import {
  FileText,
  Heart,
  History,
  Home,
  Lock,
  RefreshCw,
  User,
} from 'lucide-react'

import dynamic from 'next/dynamic'
import { useRouter } from 'next/navigation'

import { getShortId } from '@/lib/utils/slug.utils'
import {
  ModalRegistrarInteres,
  ReactivarClienteModal,
} from '@/modules/clientes/components/modals'
import {
  useAsignacionVivienda,
  useClienteDetalle,
} from '@/modules/clientes/hooks'
import { useEliminarClienteMutation } from '@/modules/clientes/hooks/useClientesQuery'
import { useDocumentosPendientes } from '@/modules/clientes/hooks/useDocumentosPendientes'
import { useReactivarCliente } from '@/modules/clientes/hooks/useReactivarCliente'
import type { Cliente } from '@/modules/clientes/types'
import {
  esParaMasAdelante,
  negociacionVigente,
} from '@/modules/clientes/utils/boleta-registro'
import {
  DetalleAviso,
  DetalleCargando,
  DetalleTabs,
  PaginaDetalle,
  type TabDetalle,
} from '@/shared/components/detalle'
import { BotonPrincipal } from '@/shared/components/list-page'
import { useModal } from '@/shared/components/modals'
import { Tooltip } from '@/shared/components/ui'
import { DocumentosListaEsqueleto } from '@/shared/documentos/components/lista/DocumentosListaEsqueleto'

import { ClienteDetalleHeader } from './components/ClienteDetalleHeader'
import {
  HistorialEsqueleto,
  InteresesEsqueleto,
  NegociacionEsqueleto,
} from './components/TabsEsqueletos'
import { useAccionCrearNegociacion } from './hooks/useAccionCrearNegociacion'
import { useClienteDetallePermisos } from './hooks/useClienteDetallePermisos'
import { GeneralTab } from './tabs/general-tab'

// Tabs pesados — se cargan solo cuando el usuario los abre
const InteresesTab = dynamic(
  () => import('./tabs/intereses-tab').then(m => ({ default: m.InteresesTab })),
  {
    loading: () => <InteresesEsqueleto />,
  }
)
const NegociacionTab = dynamic(
  () =>
    import('./tabs/negociacion-tab').then(m => ({ default: m.NegociacionTab })),
  {
    loading: () => <NegociacionEsqueleto />,
  }
)
const DocumentosTab = dynamic(
  () =>
    import('./tabs/documentos-tab').then(m => ({ default: m.DocumentosTab })),
  {
    loading: () => <DocumentosListaEsqueleto />,
  }
)
const HistorialTab = dynamic(
  () => import('./tabs/historial-tab').then(m => ({ default: m.HistorialTab })),
  {
    loading: () => <HistorialEsqueleto />,
  }
)

type TabId =
  | 'general'
  | 'intereses'
  | 'negociacion'
  | 'documentos'
  | 'historial'

/** Por qué no se puede eliminar (mismas reglas que la lista de clientes) */
function motivoNoEliminar(c: Cliente): string | null {
  if ((c.estadisticas?.negociaciones_activas ?? 0) > 0)
    return 'No se puede eliminar: tiene una negociación activa'
  if (c.estado === 'Propietario')
    return 'No se puede eliminar: el cliente es propietario'
  if (c.estado === 'En Proceso de Renuncia')
    return 'No se puede eliminar: tiene una renuncia en proceso'
  return null
}

interface ClienteDetalleClientProps {
  clienteId: string // UUID del cliente (resuelto en el Server Component)
}

export default function ClienteDetalleClient({
  clienteId,
}: ClienteDetalleClientProps) {
  const router = useRouter()
  const { confirm } = useModal()
  const permisos = useClienteDetallePermisos()
  const eliminarMutation = useEliminarClienteMutation()

  const {
    clienteUUID,
    cliente,
    loading,
    activeTab: pestanaUrl,
    modalInteresAbierto,
    tieneCedula,
    totalDocumentos,
    cambiarTab,
    abrirModalInteres,
    cerrarModalInteres,
    recargarCliente,
  } = useClienteDetalle({ clienteId })

  // Aviso en la pestaña Documentos, para verlo desde cualquier otra
  const { data: documentosPendientes = [] } = useDocumentosPendientes(
    cliente?.id ?? '',
    { enabled: permisos.canVerDocumentos && permisos.canSubirDocumentos }
  )
  const negociacion = negociacionVigente(cliente?.negociaciones)
  const faltantes = documentosPendientes.filter(
    d =>
      d.estado === 'Pendiente' &&
      d.metadata?.nivel_validacion === 'DOCUMENTO_OBLIGATORIO' &&
      !esParaMasAdelante(d.tipo_documento, negociacion?.viviendas?.estado)
  ).length

  // La pestaña llega en la URL (?tab=…): si el usuario no tiene permiso para
  // ella, se abre Información general (la barra ni siquiera la muestra)
  const permitida: Record<TabId, boolean> = {
    general: true,
    intereses: true,
    negociacion: permisos.canVerNegociacion,
    documentos: permisos.canVerDocumentos,
    historial: permisos.canVerHistorial,
  }
  const activeTab: TabId = permitida[pestanaUrl as TabId]
    ? (pestanaUrl as TabId)
    : 'general'

  // Mount-once: mantiene tabs visitados en el DOM (ocultos con `hidden`) para evitar re-fetches
  const [visitedTabs, setVisitedTabs] = useState<Set<string>>(
    new Set(['general'])
  )
  useEffect(() => {
    setVisitedTabs(prev => {
      if (prev.has(activeTab)) return prev
      const next = new Set(prev)
      next.add(activeTab)
      return next
    })
  }, [activeTab])

  const irADocumentos = useCallback(
    () => cambiarTab('documentos'),
    [cambiarTab]
  )

  // ── Reactivar cliente que renunció ──
  const {
    modalReactivarAbierto,
    verificandoRenuncia,
    handleReactivarCliente,
    handleConfirmarReactivacion,
    cerrarModalReactivar,
  } = useReactivarCliente({
    clienteUUID,
    onReactivado: recargarCliente,
  })

  // ── Asignación de vivienda (validación centralizada) ──
  const {
    tieneCedula: tieneCedulaAsignacion,
    puedeAsignar,
    cargando: cargandoAsignacion,
    handleIniciarAsignacion,
    mensajeValidacion,
  } = useAsignacionVivienda({
    clienteId: clienteUUID || '',
    clienteNombre: cliente?.nombre_completo || '',
    clienteSlug: clienteUUID ? getShortId(clienteUUID) : '',
  })

  useAccionCrearNegociacion({
    listo: !!cliente && !!clienteUUID,
    tieneCedula: tieneCedulaAsignacion,
    iniciarAsignacion: handleIniciarAsignacion,
    irADocumentos,
  })

  if (!clienteUUID || loading)
    return <DetalleCargando label='Cargando cliente' />
  if (!cliente)
    return (
      <DetalleAviso
        titulo='No encontramos al cliente'
        mensaje='El cliente que buscas no existe o fue eliminado.'
        volver={{ label: 'Volver a clientes', href: '/clientes' }}
      />
    )

  // Activo con negociación completada o saldo 0 se muestra como Propietario
  const esPropietario =
    cliente.estado === 'Propietario' ||
    !!cliente.negociaciones?.find(
      n => n.estado === 'Completada' || n.saldo_pendiente <= 0
    )
  const estadoDisplay = esPropietario ? 'Propietario' : cliente.estado

  const handleEliminar = async () => {
    const confirmado = await confirm({
      title: 'Eliminar cliente',
      message: `¿Seguro que quieres eliminar a ${cliente.nombre_completo}? Esta acción no se puede deshacer.`,
      variant: 'danger',
      confirmText: 'Eliminar',
      cancelText: 'Cancelar',
    })
    if (!confirmado) return
    try {
      await eliminarMutation.mutateAsync(cliente.id)
      router.push('/clientes')
    } catch {
      // El toast de error lo muestra la mutación
    }
  }

  const puedeAsignarVivienda =
    permisos.canAsignarVivienda &&
    cliente.estado === 'Interesado' &&
    !cliente.negociaciones?.some(n => n.estado !== 'Cerrada por Renuncia')

  const acciones = (
    <>
      {puedeAsignarVivienda && (
        <Tooltip content={mensajeValidacion} side='bottom'>
          <span className='inline-flex'>
            <BotonPrincipal
              variante='enMarca'
              icon={puedeAsignar && !cargandoAsignacion ? Home : Lock}
              onClick={handleIniciarAsignacion}
              disabled={!puedeAsignar || cargandoAsignacion}
            >
              Asignar vivienda
            </BotonPrincipal>
          </span>
        </Tooltip>
      )}

      {cliente.estado === 'Renunció' && (
        <BotonPrincipal
          variante='enMarca'
          icon={RefreshCw}
          onClick={handleReactivarCliente}
          cargando={verificandoRenuncia}
        >
          {verificandoRenuncia ? 'Verificando…' : 'Reactivar cliente'}
        </BotonPrincipal>
      )}
    </>
  )

  const tabs: TabDetalle<TabId>[] = [
    { id: 'general' as const, label: 'Información general', icon: User },
    {
      id: 'intereses' as const,
      label: 'Intereses',
      icon: Heart,
      count: cliente.intereses?.length ?? 0,
    },
    ...(permisos.canVerNegociacion
      ? [
          {
            id: 'negociacion' as const,
            label: 'Negociación',
            icon: Home,
            count:
              cliente.negociaciones?.filter(
                n =>
                  n.estado !== 'Cerrada por Renuncia' &&
                  n.estado !== 'Cerrada por Traslado'
              ).length ?? 0,
          },
        ]
      : []),
    ...(permisos.canVerDocumentos
      ? [
          {
            id: 'documentos' as const,
            label: 'Documentos',
            icon: FileText,
            count: totalDocumentos,
            alerta: !tieneCedula
              ? 'Falta la cédula del cliente'
              : faltantes > 0
                ? faltantes === 1
                  ? 'Falta 1 documento obligatorio'
                  : `Faltan ${faltantes} documentos obligatorios`
                : null,
          },
        ]
      : []),
    ...(permisos.canVerHistorial
      ? [{ id: 'historial' as const, label: 'Historial', icon: History }]
      : []),
  ]

  return (
    <>
      <PaginaDetalle>
        <ClienteDetalleHeader
          cliente={cliente}
          estado={estadoDisplay}
          negociacion={negociacion}
          acciones={acciones}
          canVerAbonos={permisos.canVerAbonos}
          canVerVivienda={permisos.canVerViviendas}
          onEditar={
            permisos.canEdit
              ? () => router.push(`/clientes/${getShortId(clienteId)}/editar`)
              : undefined
          }
          onEliminar={permisos.canDelete ? handleEliminar : undefined}
          motivoNoEliminar={motivoNoEliminar(cliente)}
        />

        <DetalleTabs
          etiqueta='Secciones del cliente'
          tabs={tabs}
          activa={activeTab as TabId}
          onCambiar={cambiarTab}
        />

        <div>
          {/* General — siempre montado (import estático) */}
          <div
            role='tabpanel'
            id='panel-general'
            className={activeTab !== 'general' ? 'hidden' : ''}
          >
            <GeneralTab
              cliente={cliente}
              canMostrarBannerDocumentos={
                permisos.canVerDocumentos && permisos.canSubirDocumentos
              }
              onIrADocumentos={irADocumentos}
            />
          </div>

          {(activeTab === 'intereses' || visitedTabs.has('intereses')) && (
            <div
              role='tabpanel'
              id='panel-intereses'
              className={activeTab !== 'intereses' ? 'hidden' : ''}
            >
              <InteresesTab
                cliente={cliente}
                onRegistrarInteres={abrirModalInteres}
                onVerNegociacion={
                  permisos.canVerNegociacion
                    ? () => cambiarTab('negociacion')
                    : undefined
                }
              />
            </div>
          )}

          {(activeTab === 'negociacion' || visitedTabs.has('negociacion')) && (
            <div
              role='tabpanel'
              id='panel-negociacion'
              className={activeTab !== 'negociacion' ? 'hidden' : ''}
            >
              <NegociacionTab
                cliente={cliente}
                onIrADocumentos={irADocumentos}
              />
            </div>
          )}

          {(activeTab === 'documentos' || visitedTabs.has('documentos')) && (
            <div
              role='tabpanel'
              id='panel-documentos'
              className={activeTab !== 'documentos' ? 'hidden' : ''}
            >
              <DocumentosTab cliente={cliente} />
            </div>
          )}

          {(activeTab === 'historial' || visitedTabs.has('historial')) && (
            <div
              role='tabpanel'
              id='panel-historial'
              className={activeTab !== 'historial' ? 'hidden' : ''}
            >
              <HistorialTab
                clienteId={clienteUUID}
                clienteNombre={`${cliente.nombres} ${cliente.apellidos}`}
                onIrATab={cambiarTab}
              />
            </div>
          )}
        </div>
      </PaginaDetalle>

      <ModalRegistrarInteres
        isOpen={modalInteresAbierto}
        onClose={cerrarModalInteres}
        clienteId={clienteUUID}
        onSuccess={() => {
          cerrarModalInteres()
          recargarCliente()
        }}
      />

      <ReactivarClienteModal
        isOpen={modalReactivarAbierto}
        nombreCliente={cliente.nombre_completo || ''}
        onClose={cerrarModalReactivar}
        onConfirm={handleConfirmarReactivacion}
      />
    </>
  )
}
