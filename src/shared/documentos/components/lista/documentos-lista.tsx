'use client'

import { useState } from 'react'

import { AnimatePresence, motion } from 'framer-motion'
import {
  Archive,
  ArrowUpDown,
  Calendar,
  ChevronDown,
  ChevronUp,
  FileText,
  FileX,
  FolderCog,
  FolderPlus,
  Pin,
  Upload,
} from 'lucide-react'

import { usePermisosQuery } from '@/modules/usuarios/hooks'
import type { Modulo } from '@/modules/usuarios/types'
import { SUPERFICIE } from '@/shared/components/detalle/TarjetaDetalle'
import {
  BotonPrincipal,
  BotonSecundario,
} from '@/shared/components/list-page/BotonesEncabezado'
import { ConfirmacionModal } from '@/shared/components/modals/ConfirmacionModal'
import { EmptyState } from '@/shared/components/ui/EmptyState'
import { type ModuleName } from '@/shared/config/module-themes'
import type { CarpetaConConteo } from '@/shared/documentos/types/carpeta.types'
import type { DocumentoProyecto } from '@/shared/documentos/types/documento.types'
import { cn } from '@/shared/utils/helpers'

import { useDocumentosLista, type SortCol } from '../../hooks'
import { useDocumentosStore } from '../../store/documentos.store'
import { obtenerConfiguracionEntidad, type TipoEntidad } from '../../types'
import {
  CarpetaBreadcrumbs,
  CarpetaCard,
  CarpetaFormModal,
  MoverACarpetaModal,
} from '../carpetas'
import { ArchivarDocumentoModal, RestaurarDocumentoModal } from '../modals'
import { DocumentoViewer } from '../viewer/documento-viewer'

import { DocumentoCardHorizontal } from './documento-card-horizontal'
import { DocumentosFiltros } from './documentos-filtros'
import { DocumentosListaEsqueleto } from './DocumentosListaEsqueleto'

interface DocumentosListaProps {
  entidadId: string // ✅ GENÉRICO (antes proyectoId)
  tipoEntidad: TipoEntidad // ✅ NUEVO: 'proyecto', 'vivienda', etc.
  onViewDocumento?: (documento: DocumentoProyecto) => void
  onUploadClick?: (carpetaId?: string | null) => void
  onCategoriasClick?: () => void // 🗂 Acción de gestionar categorías
  moduleName?: ModuleName // 🎨 Tema del módulo
  defaultVista?: 'grid' | 'lista'
}

export function DocumentosLista({
  entidadId,
  tipoEntidad,
  onViewDocumento,
  onUploadClick,
  onCategoriasClick,
  moduleName, // 🎨 Inferir desde tipoEntidad si no se pasa
  defaultVista = 'lista',
}: DocumentosListaProps) {
  // 🎨 Auto-inferir moduleName desde tipoEntidad si no se especifica
  const config = obtenerConfiguracionEntidad(tipoEntidad)
  const themeModuleName = moduleName || config.moduleName

  // 🔒 Permisos: basados en permisos_rol del módulo 'documentos', no del módulo padre
  const { puede, esAdmin } = usePermisosQuery()
  const canUpload = esAdmin || puede('documentos' as Modulo, 'subir')
  const canCreate = canUpload // "Nueva carpeta" también requiere poder subir
  const canDelete = esAdmin || puede('documentos' as Modulo, 'eliminar')
  const vistaActual = useDocumentosStore(state => state.vistaActual)
  const setVistaActual = useDocumentosStore(state => state.setVistaActual)

  const {
    vista: _vista,
    setVista: _setVista,
    documentoSeleccionado,
    modalViewerAbierto,
    urlPreview,
    errorPreview,
    modalArchivarAbierto,
    setModalArchivarAbierto, // ✅ Extraer setter del hook
    documentoParaArchivar,
    modalRestaurarAbierto,
    setModalRestaurarAbierto,
    documentoParaRestaurar,
    procesandoRestaurar,
    modalEliminarAbierto,
    documentoParaEliminar: _documentoParaEliminar,
    datosModalEliminar,
    procesandoEliminar,
    confirmarEliminar,
    cancelarEliminar,
    documentosMostrar,
    documentosOrdenados,
    navegacionViewer,
    sortCol,
    sortDir,
    toggleSort,
    categorias,
    cargandoDocumentos,
    hasDocumentos,
    tipoEntidad: tipoEntidadFromHook, // ✅ Extraer tipoEntidad del hook
    // ✅ Carpetas
    carpetas,
    carpetaActualId,
    breadcrumbs,
    navegarACarpeta,
    handleCrearCarpeta,
    handleRenombrarCarpeta,
    handleEliminarCarpeta,
    handleMoverDocumento,
    crearCarpetaCargando,
    moverDocumentoCargando,
    handleView,
    handleCloseViewer,
    handleDownload,
    handleToggleImportante,
    handleArchive,
    confirmarArchivado,
    confirmarRestauracion,
    handleDelete,
    getCategoriaByDocumento,
    refrescar, // 🆕 Para refrescar después de editar/reemplazar
  } = useDocumentosLista({
    entidadId,
    tipoEntidad,
    onViewDocumento,
    defaultVista,
  })

  // Estado de modales de carpetas
  const [modalCarpetaAbierto, setModalCarpetaAbierto] = useState(false)
  const [carpetaParaEditar, setCarpetaParaEditar] =
    useState<CarpetaConConteo | null>(null)
  const [modalMoverAbierto, setModalMoverAbierto] = useState(false)
  const [documentoParaMover, setDocumentoParaMover] =
    useState<DocumentoProyecto | null>(null)
  const [carpetaParaEliminar, setCarpetaParaEliminar] =
    useState<CarpetaConConteo | null>(null)

  const renderSortBtn = (col: SortCol, label: string) => {
    const active = sortCol === col
    const Icono = !active
      ? ArrowUpDown
      : sortDir === 'asc'
        ? ChevronUp
        : ChevronDown
    return (
      <button
        type='button'
        onClick={() => toggleSort(col)}
        className={cn(
          'flex items-center gap-1 transition-colors hover:text-white',
          active && 'text-white'
        )}
      >
        {label}
        <Icono className={cn('h-3.5 w-3.5', !active && 'opacity-50')} />
      </button>
    )
  }

  // 🆕 Wrapper para refrescar (compatible con tipo void)
  const handleRefresh = async () => {
    await refrescar()
  }

  if (cargandoDocumentos) {
    return <DocumentosListaEsqueleto />
  }

  const ancladosCount = documentosMostrar.filter(d => d.es_importante).length
  const porVencerCount = documentosMostrar.filter(d => {
    if (!d.fecha_vencimiento) return false
    const dias = Math.ceil(
      (new Date(d.fecha_vencimiento).getTime() - Date.now()) /
        (1000 * 60 * 60 * 24)
    )
    return dias >= 0 && dias <= 30
  }).length

  const tabs = [
    { id: 'activos' as const, label: 'Activos', icon: FileText },
    { id: 'archivados' as const, label: 'Archivados', icon: Archive },
  ]

  return (
    <div className='space-y-5'>
      {/* Activos / archivados + acciones */}
      <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
        <div
          role='tablist'
          aria-label='Estado de los documentos'
          className='inline-flex gap-1 self-start rounded-lg bg-slate-200/70 p-1 dark:bg-slate-800'
        >
          {tabs.map(t => {
            const Icon = t.icon
            const activo = vistaActual === t.id
            return (
              <button
                key={t.id}
                type='button'
                role='tab'
                aria-selected={activo}
                onClick={() => setVistaActual(t.id)}
                className={cn(
                  'flex min-h-9 items-center gap-2 rounded-md px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c62828]',
                  activo
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-600 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                )}
              >
                <Icon className='h-4 w-4' />
                {t.label}
              </button>
            )
          })}
        </div>

        {canCreate ? (
          <div className='flex flex-wrap items-center gap-2'>
            {onCategoriasClick ? (
              <BotonSecundario icon={FolderCog} onClick={onCategoriasClick}>
                Categorías
              </BotonSecundario>
            ) : null}
            {vistaActual === 'activos' ? (
              <BotonSecundario
                icon={FolderPlus}
                onClick={() => {
                  setCarpetaParaEditar(null)
                  setModalCarpetaAbierto(true)
                }}
              >
                Nueva carpeta
              </BotonSecundario>
            ) : null}
            {onUploadClick ? (
              <BotonPrincipal
                variante='marca'
                icon={Upload}
                onClick={() => onUploadClick(carpetaActualId)}
              >
                Subir documento
              </BotonPrincipal>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Breadcrumbs de carpetas */}
      {breadcrumbs.length > 1 ? (
        <CarpetaBreadcrumbs
          breadcrumbs={breadcrumbs}
          onNavigate={navegarACarpeta}
        />
      ) : null}

      {/* Carpetas (solo activos) */}
      {vistaActual === 'activos' && carpetas.length > 0 ? (
        <section
          aria-label='Carpetas'
          className='grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4'
        >
          {carpetas.map(carpeta => (
            <CarpetaCard
              key={carpeta.id}
              carpeta={carpeta}
              onOpen={navegarACarpeta}
              onRename={c => {
                setCarpetaParaEditar(c)
                setModalCarpetaAbierto(true)
              }}
              onDelete={setCarpetaParaEliminar}
            />
          ))}
        </section>
      ) : null}

      {/* Barra de filtros + contadores */}
      <div className='space-y-2'>
        <DocumentosFiltros categorias={categorias} />
        {documentosMostrar.length > 0 ? (
          <p className='flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600 dark:text-slate-400'>
            <span className='font-semibold text-slate-700 dark:text-slate-200'>
              {documentosMostrar.length}{' '}
              {documentosMostrar.length === 1 ? 'documento' : 'documentos'}
            </span>
            {ancladosCount > 0 ? (
              <span className='inline-flex items-center gap-1.5'>
                <Pin className='h-3.5 w-3.5 fill-current text-[#c62828] dark:text-red-400' />
                {ancladosCount} {ancladosCount === 1 ? 'anclado' : 'anclados'}
              </span>
            ) : null}
            {porVencerCount > 0 ? (
              <span className='inline-flex items-center gap-1.5 font-semibold text-amber-800 dark:text-amber-300'>
                <Calendar className='h-3.5 w-3.5' />
                {porVencerCount} por vencer
              </span>
            ) : null}
          </p>
        ) : null}
      </div>

      {/* Lista de documentos */}
      {documentosMostrar.length === 0 ? (
        carpetas.length > 0 && vistaActual === 'activos' ? (
          <EmptyState
            icon={FileX}
            title='Sin archivos en esta ubicación'
            description='Puedes subir archivos directamente aquí o abrir una carpeta'
            action={
              onUploadClick && canCreate
                ? {
                    label: 'Subir archivo aquí',
                    onClick: () => onUploadClick?.(carpetaActualId),
                  }
                : undefined
            }
          />
        ) : (
          <EmptyState
            icon={vistaActual === 'archivados' ? Archive : FileX}
            title={
              vistaActual === 'archivados'
                ? 'No hay documentos archivados'
                : 'No se encontraron documentos'
            }
            description={
              vistaActual === 'archivados'
                ? 'Los documentos que archives aparecerán aquí'
                : !hasDocumentos
                  ? `Aún no has subido ningún documento a este ${config.nombreSingular}`
                  : 'No hay documentos que coincidan con los filtros aplicados'
            }
            action={
              !hasDocumentos &&
              onUploadClick &&
              canCreate &&
              vistaActual === 'activos'
                ? {
                    label: 'Subir primer documento',
                    onClick: () => onUploadClick?.(carpetaActualId),
                  }
                : undefined
            }
          />
        )
      ) : (
        <div className={cn(SUPERFICIE, 'overflow-hidden')}>
          <div className='hidden min-h-11 items-center gap-4 bg-zinc-900 px-4 text-sm font-semibold text-white/75 md:flex'>
            <div className='flex min-w-0 flex-1 items-center'>
              {renderSortBtn('titulo', 'Nombre')}
            </div>
            <div className='w-48 flex-shrink-0'>Categoría</div>
            <div className='hidden w-44 flex-shrink-0 xl:block'>Subido por</div>
            <div className='hidden w-28 flex-shrink-0 lg:block'>
              {renderSortBtn('fecha_documento', 'Emisión')}
            </div>
            <div className='hidden w-20 flex-shrink-0 justify-end lg:flex'>
              {renderSortBtn('tamano_bytes', 'Tamaño')}
            </div>
            <div className='w-20 flex-shrink-0' />
          </div>
          <AnimatePresence mode='popLayout'>
            <motion.div
              key='lista'
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className='divide-y divide-slate-200 dark:divide-slate-700/60'
            >
              {documentosOrdenados.map((documento, index) => {
                const categoria = getCategoriaByDocumento(documento)
                return (
                  <motion.div
                    key={documento.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ delay: Math.min(index, 15) * 0.015 }}
                  >
                    <DocumentoCardHorizontal
                      documento={documento}
                      categoria={categoria}
                      categorias={categorias}
                      tipoEntidad={tipoEntidadFromHook}
                      onView={handleView}
                      onDownload={handleDownload}
                      onToggleImportante={handleToggleImportante}
                      onArchive={handleArchive}
                      onDelete={canDelete ? handleDelete : undefined}
                      onRefresh={handleRefresh}
                      moduleName={themeModuleName}
                      esArchivado={vistaActual === 'archivados'}
                      onMoverACarpeta={doc => {
                        setDocumentoParaMover(doc)
                        setModalMoverAbierto(true)
                      }}
                    />
                  </motion.div>
                )
              })}
            </motion.div>
          </AnimatePresence>
        </div>
      )}

      {/* Modal Viewer */}
      <DocumentoViewer
        documento={documentoSeleccionado}
        isOpen={modalViewerAbierto}
        onClose={handleCloseViewer}
        onDownload={handleDownload}
        onDelete={canDelete ? handleDelete : undefined}
        urlPreview={urlPreview}
        errorPreview={errorPreview}
        navegacion={navegacionViewer}
        moduleName={themeModuleName}
      />

      {/* Modal Archivar con motivo */}
      <ArchivarDocumentoModal
        isOpen={modalArchivarAbierto}
        onClose={() => setModalArchivarAbierto(false)}
        onConfirm={confirmarArchivado}
        tituloDocumento={documentoParaArchivar?.titulo || ''}
        moduleName={themeModuleName}
      />

      {/* Modal Restaurar con confirmación */}
      <RestaurarDocumentoModal
        isOpen={modalRestaurarAbierto}
        onClose={() => setModalRestaurarAbierto(false)}
        onConfirm={confirmarRestauracion}
        documentoTitulo={documentoParaRestaurar?.titulo || ''}
        moduleName={themeModuleName}
        procesando={procesandoRestaurar}
      />

      {/* Modal Eliminar con confirmación */}
      <ConfirmacionModal
        isOpen={modalEliminarAbierto}
        onClose={cancelarEliminar}
        onConfirm={confirmarEliminar}
        variant='danger'
        title={datosModalEliminar.title}
        message={datosModalEliminar.message}
        confirmText={datosModalEliminar.confirmText}
        cancelText='Cancelar'
        isLoading={procesandoEliminar}
        loadingText='Eliminando...'
      />

      {/* 📁 Confirmación eliminar carpeta */}
      <ConfirmacionModal
        isOpen={carpetaParaEliminar !== null}
        onClose={() => setCarpetaParaEliminar(null)}
        onConfirm={async () => {
          if (carpetaParaEliminar) {
            await handleEliminarCarpeta(carpetaParaEliminar.id)
          }
          setCarpetaParaEliminar(null)
        }}
        variant='danger'
        title='Eliminar carpeta'
        message={`¿Eliminar la carpeta "${carpetaParaEliminar?.nombre ?? ''}"? Los documentos dentro volverán a la raíz.`}
        confirmText='Eliminar'
        cancelText='Cancelar'
      />

      {/* 📁 Modal Crear/Renombrar Carpeta */}
      <CarpetaFormModal
        isOpen={modalCarpetaAbierto}
        onClose={() => {
          setModalCarpetaAbierto(false)
          setCarpetaParaEditar(null)
        }}
        onSubmit={async (nombre, descripcion) => {
          if (carpetaParaEditar) {
            await handleRenombrarCarpeta(carpetaParaEditar.id, nombre)
          } else {
            await handleCrearCarpeta(nombre, descripcion)
          }
          setModalCarpetaAbierto(false)
          setCarpetaParaEditar(null)
        }}
        carpeta={carpetaParaEditar}
        cargando={crearCarpetaCargando}
      />

      {/* 📁 Modal Mover a Carpeta */}
      <MoverACarpetaModal
        isOpen={modalMoverAbierto}
        onClose={() => {
          setModalMoverAbierto(false)
          setDocumentoParaMover(null)
        }}
        onMover={async carpetaDestinoId => {
          if (documentoParaMover) {
            await handleMoverDocumento(documentoParaMover.id, carpetaDestinoId)
          }
          setModalMoverAbierto(false)
          setDocumentoParaMover(null)
        }}
        entidadId={entidadId}
        tipoEntidad={tipoEntidad}
        carpetaActualId={
          documentoParaMover
            ? (((documentoParaMover as unknown as Record<string, unknown>)
                .carpeta_id as string | null) ?? null)
            : null
        }
        cargando={moverDocumentoCargando}
      />
    </div>
  )
}
