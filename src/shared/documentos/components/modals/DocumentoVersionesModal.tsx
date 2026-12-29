'use client'

/**
 * Versiones de un documento: la actual primero, con ver, descargar,
 * restaurar (con motivo) y, para administradores, estado y eliminar.
 */

import { useEffect, useRef, useState } from 'react'

import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertCircle,
  AlertTriangle,
  Download,
  Eye,
  FileText,
  History,
  Loader2,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react'
import { createPortal } from 'react-dom'

import { formatDateCompact } from '@/lib/utils/date.utils'
import { SectionLoadingSpinner } from '@/shared/components/ui'
import { type ModuleName } from '@/shared/config/module-themes'
import { useDocumentoVersiones } from '@/shared/documentos/hooks/useDocumentoVersiones'
import type { EstadoVersion } from '@/shared/documentos/types/documento.types'
import { cn } from '@/shared/utils/helpers'

import {
  EstadoVersionAlert,
  EstadoVersionBadge,
} from '../shared/EstadoVersionBadge'

import {
  MarcarEstadoVersionModal,
  type AccionEstado,
} from './MarcarEstadoVersionModal'

const BOTON_VERSION =
  'inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-slate-700 ring-1 ring-inset ring-slate-300 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c62828] disabled:cursor-not-allowed disabled:opacity-50 dark:text-slate-200 dark:ring-slate-600 dark:hover:bg-slate-700'

interface DocumentoVersionesModalProps {
  isOpen: boolean
  documentoId: string
  onClose: () => void
  onVersionRestaurada?: () => void
  tipoEntidad?: 'proyecto' | 'vivienda' | 'cliente' // 🆕 Determina qué tabla usar
  moduleName?: ModuleName
}

export function DocumentoVersionesModal({
  isOpen,
  documentoId,
  onClose,
  onVersionRestaurada,
  tipoEntidad = 'proyecto', // 🆕 Default a proyecto para mantener compatibilidad
}: DocumentoVersionesModalProps) {
  // Estado local para modal de estados de versión
  const [modalEstadoOpen, setModalEstadoOpen] = useState(false)
  const [accionEstado, setAccionEstado] = useState<AccionEstado>('erronea')
  const [versionSeleccionada, setVersionSeleccionada] = useState<{
    id: string
    numero: number
  } | null>(null)

  // 🎯 Estado para dropdown de Estado (con portal)
  const [dropdownAbierto, setDropdownAbierto] = useState<string | null>(null)
  const [posicionDropdown, setPosicionDropdown] = useState({ top: 0, left: 0 })
  const botonEstadoRef = useRef<HTMLButtonElement>(null)

  // Cerrar dropdown al hacer click fuera
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownAbierto &&
        !botonEstadoRef.current?.contains(e.target as Node)
      ) {
        setDropdownAbierto(null)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [dropdownAbierto])

  const {
    versiones,
    cargando,
    restaurando,
    eliminando,
    perfil,
    mostrarModalMotivo,
    versionARestaurar,
    motivoRestauracion,
    setMotivoRestauracion,
    versionAEliminar,
    motivoEliminacion,
    setMotivoEliminacion,
    setVersionAEliminar,
    handleVerDocumento,
    handleDescargar,
    solicitarRestauracion,
    cancelarRestauracion,
    handleRestaurar,
    handleEliminar,
    confirmarEliminacion,
  } = useDocumentoVersiones({
    documentoId,
    isOpen,
    onVersionRestaurada,
    onClose, // ✅ Pasar callback de cierre
    tipoEntidad, // 🆕 Pasar tipo de entidad al hook
  })

  const esAdministrador = perfil?.rol === 'Administrador'

  // Handlers para modal de estados
  const abrirModalEstado = (
    versionId: string,
    versionNumero: number,
    accion: AccionEstado
  ) => {
    setVersionSeleccionada({ id: versionId, numero: versionNumero })
    setAccionEstado(accion)
    setModalEstadoOpen(true)
  }

  const cerrarModalEstado = () => {
    setModalEstadoOpen(false)
    setVersionSeleccionada(null)
  }

  // Formatear nombre de usuario
  const formatearNombreUsuario = (
    email: string | null,
    usuario?: { nombres?: string; apellidos?: string }
  ) => {
    if (usuario?.nombres && usuario?.apellidos) {
      return `${usuario.nombres} ${usuario.apellidos}`
    }
    if (!email) return 'Usuario desconocido'
    if (email.includes('@')) {
      return email
        .split('@')[0]
        .replace(/[._]/g, ' ')
        .replace(/\b\w/g, l => l.toUpperCase())
    }
    return email
  }

  if (!isOpen) return null

  const modalContent = (
    <AnimatePresence>
      <div
        key='modal-versiones'
        className='fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 p-4'
        onClick={e => e.stopPropagation()}
      >
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          className='relative max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-800'
        >
          {/* Header - Gradiente dinámico según módulo */}
          <div className='bg-gradient-to-br from-[#d42f2f] via-[#c62828] to-[#8e1620] px-5 py-4 sm:px-6'>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-3'>
                <History className='h-5 w-5 flex-shrink-0 text-white' />
                <div>
                  <h2 className='font-[family-name:var(--font-jakarta)] text-lg font-bold text-white'>
                    Versiones del documento
                  </h2>
                  <p className='mt-0.5 text-sm text-white/90'>
                    {versiones.length}{' '}
                    {versiones.length === 1 ? 'versión' : 'versiones'}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className='flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg text-white/90 transition-colors hover:bg-white/10 hover:text-white'
              >
                <X className='h-5 w-5' />
              </button>
            </div>
          </div>

          {/* Content - Scrollable */}
          <div className='max-h-[calc(90vh-5rem)] overflow-y-auto p-6'>
            {cargando ? (
              <SectionLoadingSpinner
                label='Cargando versiones...'
                moduleName='documentos'
                icon={History}
              />
            ) : versiones.length === 0 ? (
              <div className='flex flex-col items-center justify-center py-12'>
                <FileText className='mb-3 h-12 w-12 text-slate-400 dark:text-slate-600' />
                <p className='text-sm text-slate-600 dark:text-slate-400'>
                  No hay versiones disponibles
                </p>
              </div>
            ) : (
              <ul className='divide-y divide-slate-200 dark:divide-slate-700/60'>
                {versiones.map((version, index) => {
                  const esActual = version.es_version_actual
                  const esOriginal = version.version === 1
                  const cambios =
                    version.metadata && typeof version.metadata === 'object'
                      ? (version.metadata as Record<string, unknown>).cambios
                      : null
                  const estadoVersion =
                    ((version as unknown as Record<string, unknown>)
                      .estado_version as EstadoVersion) || 'valida'

                  // 🆒 OPCIÓN C: Numeración secuencial visual (v1, v2, v3) + original para auditoría
                  const versionSecuencial = versiones.length - index // De mayor a menor (actual = 1)
                  const versionOriginal = version.version
                  const tieneDiferencia = versionSecuencial !== versionOriginal

                  return (
                    <li
                      key={version.id}
                      className='grid gap-x-5 gap-y-2 py-5 first:pt-0 last:pb-0 sm:grid-cols-[3.5rem_1fr]'
                    >
                      <span
                        className={cn(
                          'flex h-12 w-14 items-center justify-center rounded-lg font-[family-name:var(--font-jakarta)] text-lg font-extrabold tabular-nums',
                          esActual
                            ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                            : 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200'
                        )}
                      >
                        v{versionSecuencial}
                      </span>
                      <div className='min-w-0'>
                        <h3 className='break-words text-[15px] font-bold leading-snug text-slate-900 dark:text-white'>
                          {version.titulo}
                        </h3>
                        <div className='mt-0.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-semibold text-slate-600 dark:text-slate-300'>
                          {esActual ? (
                            <span className='text-emerald-700 dark:text-emerald-400'>
                              Versión actual
                            </span>
                          ) : null}
                          {esOriginal ? <span>Original</span> : null}
                          {tieneDiferencia ? (
                            <span className='font-normal'>
                              Registrada como v{versionOriginal}
                            </span>
                          ) : null}
                          <EstadoVersionBadge estado={estadoVersion} />
                        </div>
                        <p className='mt-1 text-sm text-slate-600 dark:text-slate-400'>
                          {formatDateCompact(version.fecha_creacion)},{' '}
                          {new Date(version.fecha_creacion).toLocaleTimeString(
                            'es-CO',
                            { hour: '2-digit', minute: '2-digit', hour12: true }
                          )}
                          , por{' '}
                          {formatearNombreUsuario(
                            version.subido_por,
                            version.usuario
                          )}
                        </p>
                        {cambios || version.descripcion ? (
                          <p className='mt-2 break-words text-sm leading-relaxed text-slate-700 dark:text-slate-200'>
                            {String(cambios || version.descripcion || '')}
                          </p>
                        ) : null}

                        {/* Alerta de estado de versión */}
                        {estadoVersion !== 'valida' && (
                          <div className='mt-3'>
                            <EstadoVersionAlert
                              estado={estadoVersion}
                              motivo={
                                (version as unknown as Record<string, unknown>)
                                  .motivo_estado as string | undefined
                              }
                              versionCorrectaId={
                                (version as unknown as Record<string, unknown>)
                                  .version_corrige_a as string | undefined
                              }
                            />
                          </div>
                        )}

                        {/* Acciones */}
                        <div className='mt-3 flex flex-wrap items-center gap-2'>
                          <button
                            type='button'
                            onClick={() => handleVerDocumento(version)}
                            className={BOTON_VERSION}
                          >
                            <Eye className='h-4 w-4' />
                            Ver
                          </button>
                          <button
                            type='button'
                            onClick={() => handleDescargar(version)}
                            className={BOTON_VERSION}
                          >
                            <Download className='h-4 w-4' />
                            Descargar
                          </button>

                          {/* Restaurar (solo versiones antiguas) */}
                          {!esActual && (
                            <button
                              onClick={() =>
                                solicitarRestauracion(
                                  version.id,
                                  version.version
                                )
                              }
                              disabled={restaurando === version.id}
                              className={BOTON_VERSION}
                            >
                              {restaurando === version.id ? (
                                <>
                                  <Loader2 className='h-4 w-4 animate-spin' />
                                  Restaurando...
                                </>
                              ) : (
                                <>
                                  <RotateCcw className='h-4 w-4' />
                                  Restaurar
                                </>
                              )}
                            </button>
                          )}

                          {/* Estado de versión (Admin) */}
                          {esAdministrador && (
                            <>
                              <button
                                ref={
                                  version.id === dropdownAbierto
                                    ? botonEstadoRef
                                    : null
                                }
                                onClick={e => {
                                  const rect =
                                    e.currentTarget.getBoundingClientRect()
                                  setPosicionDropdown({
                                    top: rect.bottom + window.scrollY + 4,
                                    left: rect.left + window.scrollX,
                                  })
                                  setDropdownAbierto(
                                    dropdownAbierto === version.id
                                      ? null
                                      : version.id
                                  )
                                }}
                                className={BOTON_VERSION}
                              >
                                <AlertCircle className='h-4 w-4' />
                                Estado
                              </button>

                              {/* Dropdown renderizado en portal */}
                              {dropdownAbierto === version.id &&
                                createPortal(
                                  <div
                                    style={{
                                      position: 'absolute',
                                      top: `${posicionDropdown.top}px`,
                                      left: `${posicionDropdown.left}px`,
                                      zIndex: 9999,
                                    }}
                                    className='w-48 rounded-lg border border-slate-300 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-800'
                                  >
                                    <div className='p-1'>
                                      <button
                                        onClick={() => {
                                          abrirModalEstado(
                                            version.id,
                                            versionSecuencial,
                                            'erronea'
                                          )
                                          setDropdownAbierto(null)
                                        }}
                                        className='w-full rounded-md px-3 py-2 text-left text-sm font-medium text-slate-700 transition-colors hover:bg-red-50 dark:text-slate-300 dark:hover:bg-red-900/20'
                                      >
                                        Marcar como errónea
                                      </button>
                                      <button
                                        onClick={() => {
                                          abrirModalEstado(
                                            version.id,
                                            versionSecuencial,
                                            'obsoleta'
                                          )
                                          setDropdownAbierto(null)
                                        }}
                                        className='w-full rounded-md px-3 py-2 text-left text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-900/20'
                                      >
                                        Marcar como obsoleta
                                      </button>
                                      {estadoVersion !== 'valida' && (
                                        <button
                                          onClick={() => {
                                            abrirModalEstado(
                                              version.id,
                                              versionSecuencial,
                                              'restaurar'
                                            )
                                            setDropdownAbierto(null)
                                          }}
                                          className='w-full rounded-md px-3 py-2 text-left text-sm font-medium text-slate-700 transition-colors hover:bg-green-50 dark:text-slate-300 dark:hover:bg-green-900/20'
                                        >
                                          Restaurar a válida
                                        </button>
                                      )}
                                    </div>
                                  </div>,
                                  document.body
                                )}
                            </>
                          )}

                          {/* Eliminar (solo Admin) */}
                          {esAdministrador && (
                            <button
                              onClick={() =>
                                handleEliminar(version.id, version.version)
                              }
                              disabled={eliminando === version.id}
                              title={
                                esActual
                                  ? 'No se puede eliminar la versión actual'
                                  : 'Eliminar esta versión'
                              }
                              className={cn(
                                BOTON_VERSION,
                                'text-[#c62828] hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10'
                              )}
                            >
                              {eliminando === version.id ? (
                                <>
                                  <Loader2 className='h-4 w-4 animate-spin' />
                                  Eliminando...
                                </>
                              ) : (
                                <>
                                  <Trash2 className='h-4 w-4' />
                                  Eliminar
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </motion.div>

        {/* Modal de confirmación de restauración */}
        {mostrarModalMotivo && versionARestaurar && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className='fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/70 p-4'
            onClick={cancelarRestauracion}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              onClick={e => e.stopPropagation()}
              className='w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-800'
            >
              {/* Header */}
              <div className='bg-gradient-to-br from-[#d42f2f] via-[#c62828] to-[#8e1620] px-6 py-4'>
                <h3 className='flex items-center gap-2 text-lg font-bold text-white'>
                  <RotateCcw className='h-5 w-5' />
                  Restaurar versión
                </h3>
              </div>

              {/* Content */}
              <div className='space-y-4 p-5 sm:p-6'>
                <p className='text-sm text-slate-700 dark:text-slate-300'>
                  Estás a punto de restaurar una versión anterior. Esto creará
                  una nueva versión con el contenido de la versión seleccionada.
                </p>

                <div>
                  <label
                    htmlFor='motivo-restauracion'
                    className='mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300'
                  >
                    Motivo de la restauración *
                  </label>
                  <textarea
                    id='motivo-restauracion'
                    value={motivoRestauracion}
                    onChange={e => setMotivoRestauracion(e.target.value)}
                    placeholder='Ej: Se requiere volver a la versión anterior por error en la actualización'
                    rows={3}
                    className='w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 transition-colors focus:border-[#c62828] focus:outline-none focus:ring-2 focus:ring-[#c62828]/20 dark:border-slate-700 dark:bg-slate-900/50 dark:text-white'
                    autoFocus
                  />
                  <p className='mt-1.5 text-sm text-slate-600 dark:text-slate-400'>
                    Explica por qué necesitas restaurar esta versión
                  </p>
                </div>

                {/* Botones */}
                <div className='flex gap-3 pt-2'>
                  <button
                    onClick={cancelarRestauracion}
                    className='flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={() => handleRestaurar(versionARestaurar.id)}
                    disabled={
                      !motivoRestauracion.trim() ||
                      restaurando === versionARestaurar.id
                    }
                    className='flex-1 rounded-lg bg-[#c62828] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#a81f22] disabled:cursor-not-allowed disabled:opacity-50'
                  >
                    {restaurando === versionARestaurar.id ? (
                      <div className='flex items-center justify-center gap-2'>
                        <Loader2 className='h-4 w-4 animate-spin' />
                        Restaurando...
                      </div>
                    ) : (
                      'Restaurar versión'
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* 🗑️ MODAL DE CONFIRMACIÓN DE ELIMINACIÓN (Admin Only) */}
        {versionAEliminar && (
          <motion.div
            key='modal-eliminar'
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className='absolute inset-0 z-[110] flex items-center justify-center bg-slate-950/70 p-4'
          >
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              className='relative w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-800'
            >
              {/* Header - Rojo (peligro) */}
              <div className='bg-gradient-to-br from-[#d42f2f] via-[#c62828] to-[#8e1620] px-6 py-4'>
                <div className='flex items-center gap-3'>
                  <Trash2 className='h-5 w-5 flex-shrink-0 text-white' />
                  <div>
                    <h3 className='font-[family-name:var(--font-jakarta)] text-lg font-bold text-white'>
                      Eliminar versión {versionAEliminar.numero}
                    </h3>
                    <p className='text-sm text-red-100'>
                      Solo administradores. Requiere un motivo.
                    </p>
                  </div>
                </div>
              </div>

              {/* Body */}
              <div className='space-y-4 p-5 sm:p-6'>
                {/* Advertencia si es versión actual */}
                {versionAEliminar.esActual && (
                  <div className='rounded-lg border border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-900/20'>
                    <div className='flex gap-3'>
                      <AlertTriangle className='mt-0.5 h-5 w-5 flex-shrink-0 text-amber-600 dark:text-amber-500' />
                      <div className='flex-1'>
                        <h4 className='text-sm font-semibold text-amber-900 dark:text-amber-100'>
                          Esta es la versión actual
                        </h4>
                        <p className='mt-1 text-sm text-amber-700 dark:text-amber-300'>
                          Al eliminarla, la versión anterior se marcará como
                          actual automáticamente
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Mensaje de confirmación */}
                <p className='text-sm text-slate-600 dark:text-slate-400'>
                  ¿Estás seguro de eliminar la{' '}
                  <span className='font-semibold text-slate-900 dark:text-white'>
                    Versión {versionAEliminar.numero}
                  </span>
                  ?
                  <br />
                  Esta acción{' '}
                  <span className='font-semibold text-red-600 dark:text-red-400'>
                    se puede revertir
                  </span>{' '}
                  pero se requiere un motivo detallado.
                </p>

                {/* Campo de motivo */}
                <div>
                  <label
                    htmlFor='motivo-eliminacion'
                    className='mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300'
                  >
                    Motivo de eliminación *{' '}
                    <span className='text-sm text-slate-500'>
                      (mínimo 20 caracteres)
                    </span>
                  </label>
                  <textarea
                    id='motivo-eliminacion'
                    value={motivoEliminacion}
                    onChange={e => setMotivoEliminacion(e.target.value)}
                    placeholder='Ej: Versión cargada incorrectamente con datos duplicados del proyecto anterior'
                    rows={3}
                    className='w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 transition-colors focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-slate-700 dark:bg-slate-900/50 dark:text-white dark:focus:border-red-600'
                    autoFocus
                  />
                  <div className='mt-1.5 flex items-center justify-between'>
                    <p className='text-sm text-slate-600 dark:text-slate-400'>
                      Explica por qué eliminas esta versión
                    </p>
                    <p
                      className={`text-sm font-medium ${motivoEliminacion.length >= 20 ? 'text-green-600 dark:text-green-500' : 'text-slate-400'}`}
                    >
                      {motivoEliminacion.length}/20
                    </p>
                  </div>
                </div>

                {/* Botones */}
                <div className='flex gap-3 pt-2'>
                  <button
                    onClick={() => {
                      setVersionAEliminar(null)
                      setMotivoEliminacion('')
                    }}
                    className='flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={confirmarEliminacion}
                    disabled={
                      motivoEliminacion.length < 20 ||
                      eliminando === versionAEliminar.id
                    }
                    className='flex-1 rounded-lg bg-[#c62828] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#a81f22] disabled:cursor-not-allowed disabled:opacity-50'
                  >
                    {eliminando === versionAEliminar.id ? (
                      <div className='flex items-center justify-center gap-2'>
                        <Loader2 className='h-4 w-4 animate-spin' />
                        Eliminando...
                      </div>
                    ) : (
                      'Eliminar versión'
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* 🎨 MODAL DE ESTADOS DE VERSIÓN (Admin Only) */}
        {modalEstadoOpen && versionSeleccionada && (
          <MarcarEstadoVersionModal
            isOpen={modalEstadoOpen}
            documentoId={versionSeleccionada.id}
            proyectoId={documentoId} // El documentoId del padre es el proyectoId
            documentoPadreId={documentoId} // ✅ ID del documento padre para invalidar query correcta
            accion={accionEstado}
            versionActual={versionSeleccionada.numero}
            versionesDisponibles={
              versiones?.map(v => ({
                id: v.id,
                version: v.version,
                titulo: v.titulo || 'Sin título',
              })) || []
            }
            onClose={cerrarModalEstado}
            onSuccess={() => {
              // Refrescar datos (el hook del modal ya invalida queries)
              cerrarModalEstado()
            }}
          />
        )}
      </div>
    </AnimatePresence>
  )

  // Renderizar en Portal
  return typeof window !== 'undefined'
    ? createPortal(modalContent, document.body)
    : null
}
