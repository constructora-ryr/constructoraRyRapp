'use client'

import { useRef, useState } from 'react'

import { motion } from 'framer-motion'
import {
  AlertCircle,
  Archive,
  Crown,
  Download,
  Edit,
  Edit3,
  FileUp,
  FolderPlus,
  History,
  IdCard,
  Lock,
  MoreVertical,
  Pin,
  RefreshCw,
  Trash2,
} from 'lucide-react'
import { createPortal } from 'react-dom'

import { formatDateCompact } from '@/lib/utils/date.utils'
import { ConfirmacionModal } from '@/shared/components/modals'
import { AvatarUsuario } from '@/shared/components/usuario/AvatarUsuario'
import { type ModuleName } from '@/shared/config/module-themes'

import { useDocumentoCard } from '../../hooks'
import { useDocumentoThumbnail } from '../../hooks/useDocumentoThumbnail'
import {
  CategoriaDocumento,
  DocumentoProyecto,
  formatFileSize,
  getFileExtension,
} from '../../types/documento.types'
import type { TipoEntidad } from '../../types/entidad.types'
import { colorCategoria } from '../../utils/categoria-color'
import { getFileTypeColor, getInitials } from '../../utils/documento-card.utils'
import { BadgeEstadoProceso } from '../badge-estado-proceso'
import {
  DocumentoEditarMetadatosModal,
  DocumentoNuevaVersionModal,
  DocumentoReemplazarArchivoModal,
  DocumentoVersionesModal,
} from '../modals'

const btnFila =
  'flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c62828] dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white'

/** Categoría: cuadro con su color y el nombre */
function Categoria({
  categoria,
}: {
  categoria: { nombre: string; color: string }
}) {
  return (
    <span className='inline-flex max-w-full items-start gap-2 text-sm text-slate-700 dark:text-slate-200'>
      <span
        aria-hidden
        className='mt-1 h-3 w-3 flex-shrink-0 rounded-[3px]'
        style={{ backgroundColor: colorCategoria(categoria.color) }}
      />
      <span className='min-w-0 break-words'>{categoria.nombre}</span>
    </span>
  )
}

interface DocumentoCardHorizontalProps {
  documento: DocumentoProyecto
  categoria?: { nombre: string; color: string; icono: string }
  categorias?: CategoriaDocumento[]
  onView: (documento: DocumentoProyecto) => void
  onDownload: (documento: DocumentoProyecto) => void
  onToggleImportante: (documento: DocumentoProyecto) => void
  onArchive: (documento: DocumentoProyecto) => void
  onDelete?: (documento: DocumentoProyecto) => void
  onRename?: (documento: DocumentoProyecto) => void
  onMoverACarpeta?: (documento: DocumentoProyecto) => void
  onRefresh?: () => void | Promise<void>
  tipoEntidad?: TipoEntidad
  moduleName?: ModuleName
  esArchivado?: boolean
}

export function DocumentoCardHorizontal({
  documento,
  categoria,
  categorias = [],
  onView,
  onDownload,
  onToggleImportante,
  onArchive,
  onDelete: _onDelete,
  onRename,
  onMoverACarpeta,
  onRefresh,
  tipoEntidad = 'proyecto',
  moduleName = 'clientes',
  esArchivado = false,
}: DocumentoCardHorizontalProps) {
  const {
    esAdmin,
    menuAbierto,
    menuRef,
    toggleMenu,
    cerrarMenu,
    estaProtegido,
    puedeEliminar,
    puedeEditar,
    puedeArchivar,
    puedeSubir,
    procesoInfo: _procesoInfo,
    estadoProceso,
    verificando: _verificando,
    esDocumentoDeProceso,
    modalEditarAbierto,
    abrirModalEditar,
    cerrarModalEditar,
    modalReemplazarAbierto,
    abrirModalReemplazar,
    cerrarModalReemplazar,
    modalVersionesAbierto,
    abrirModalVersiones,
    cerrarModalVersiones,
    modalNuevaVersionAbierto,
    abrirModalNuevaVersion,
    cerrarModalNuevaVersion,
    confirmacionEliminar,
    abrirConfirmacionEliminar,
    cerrarConfirmacionEliminar,
    ejecutarEliminacion,
    eliminando,
    // Cálculos de fechas delegados al hook
    estaVencido,
    estaProximoAVencer,
    tieneVersiones,
  } = useDocumentoCard({ documento, esDocumentoProyecto: true })

  // Thumbnail para imágenes — lógica de Storage encapsulada en hook
  const esImagen = documento.tipo_mime?.startsWith('image/')
  const thumbnailUrl = useDocumentoThumbnail({
    esImagen: esImagen ?? false,
    urlStorage: documento.url_storage,
    tipoEntidad,
  })

  const [miniaturaFallo, setMiniaturaFallo] = useState(false)
  const extension = getFileExtension(documento.nombre_archivo)
  const colorTipo = getFileTypeColor(extension, documento.tipo_mime)

  // Fecha de emisión del documento; si no se registró, la de subida
  const fechaMostrada = formatDateCompact(
    documento.fecha_documento || documento.fecha_creacion
  )
  const fechaSubida = formatDateCompact(documento.fecha_creacion)
  const tituloFecha = documento.fecha_documento
    ? `Emitido el ${fechaMostrada} · subido el ${fechaSubida}`
    : `Sin fecha de emisión · subido el ${fechaSubida}`

  const tieneNotas =
    estaVencido ||
    estaProximoAVencer ||
    documento.es_documento_identidad ||
    estaProtegido ||
    (estadoProceso.esDeProceso && !!estadoProceso.estadoPaso)

  // Portal positioning para el menú
  const triggerRef = useRef<HTMLButtonElement>(null)
  const [menuPos, setMenuPos] = useState<{
    top?: number
    bottom?: number
    right: number
    maxHeight: number
  } | null>(null)

  const handleAbrirMenu = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!menuAbierto && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect()
      const spaceBelow = window.innerHeight - rect.bottom
      const rightOffset = window.innerWidth - rect.right
      const MARGIN = 8
      if (spaceBelow < 150) {
        setMenuPos({
          bottom: window.innerHeight - rect.top + MARGIN,
          right: rightOffset,
          maxHeight: rect.top - MARGIN,
        })
      } else {
        setMenuPos({
          top: rect.bottom + MARGIN,
          right: rightOffset,
          maxHeight: spaceBelow - MARGIN,
        })
      }
    }
    toggleMenu()
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={() => onView(documento)}
      className='flex cursor-pointer items-start gap-3 px-4 py-3 transition-colors duration-100 hover:bg-slate-50 dark:hover:bg-slate-700/30 md:items-center md:gap-4'
    >
      {/* Tipo de archivo (o la miniatura, si es imagen y carga) */}
      {esImagen && thumbnailUrl && !miniaturaFallo ? (
        <div className='h-11 w-10 flex-shrink-0 overflow-hidden rounded-md ring-1 ring-slate-300 dark:ring-slate-600'>
          {/* eslint-disable-next-line @next/next/no-img-element -- Miniatura firmada de Supabase Storage con dimensiones variables; next/image requeriría width/height fijos */}
          <img
            src={thumbnailUrl}
            alt=''
            loading='lazy'
            onError={() => setMiniaturaFallo(true)}
            className='h-full w-full object-cover'
          />
        </div>
      ) : (
        <span
          aria-hidden
          className='flex h-11 w-10 flex-shrink-0 items-end justify-center rounded-md pb-1.5 text-[11px] font-bold uppercase text-white [clip-path:polygon(0_0,calc(100%-11px)_0,100%_11px,100%_100%,0_100%)]'
          style={{ backgroundColor: colorTipo }}
        >
          {extension}
        </span>
      )}

      <div className='min-w-0 flex-1'>
        <p className='flex items-start gap-1.5 text-[15px] font-semibold leading-snug text-slate-900 dark:text-white'>
          {documento.es_importante ? (
            <Pin
              aria-label='Anclado'
              className='mt-0.5 h-4 w-4 flex-shrink-0 fill-current text-[#c62828] dark:text-red-400'
            />
          ) : null}
          <span className='min-w-0 break-words'>
            {documento.titulo}
            {documento.version > 1 ? (
              <span className='ml-1.5 font-normal text-slate-600 dark:text-slate-400'>
                versión {documento.version}
              </span>
            ) : null}
          </span>
        </p>

        {tieneNotas ? (
          <p className='mt-0.5 flex flex-wrap items-center gap-x-4 gap-y-0.5 text-sm font-medium text-slate-600 dark:text-slate-300'>
            {estaVencido ? (
              <span className='inline-flex items-center gap-1.5 text-[#c62828] dark:text-red-400'>
                <AlertCircle className='h-4 w-4' />
                Vencido
              </span>
            ) : estaProximoAVencer ? (
              <span className='inline-flex items-center gap-1.5 text-amber-800 dark:text-amber-300'>
                <AlertCircle className='h-4 w-4' />
                Por vencer
              </span>
            ) : null}
            {documento.es_documento_identidad ? (
              <span className='inline-flex items-center gap-1.5'>
                <IdCard className='h-4 w-4' />
                Documento de identidad
              </span>
            ) : null}
            {estaProtegido ? (
              <span className='inline-flex items-center gap-1.5'>
                <Lock className='h-4 w-4' />
                Protegido
              </span>
            ) : null}
            {estadoProceso.esDeProceso && estadoProceso.estadoPaso ? (
              <BadgeEstadoProceso estadoPaso={estadoProceso.estadoPaso} />
            ) : null}
          </p>
        ) : null}

        {/* Celular: categoría, fecha y tamaño debajo del nombre */}
        <div className='mt-1 space-y-0.5 text-sm tabular-nums text-slate-600 dark:text-slate-400 md:hidden'>
          {categoria ? <Categoria categoria={categoria} /> : null}
          <p title={tituloFecha}>
            {documento.fecha_documento ? '' : 'Subido el '}
            {fechaMostrada}, {formatFileSize(documento.tamano_bytes)}
          </p>
        </div>
      </div>

      <div className='hidden w-48 flex-shrink-0 md:block'>
        {categoria ? (
          <Categoria categoria={categoria} />
        ) : (
          <span className='text-sm text-slate-500 dark:text-slate-400'>
            Sin categoría
          </span>
        )}
      </div>

      <div className='hidden w-44 flex-shrink-0 items-center gap-2 xl:flex'>
        {documento.usuario ? (
          <>
            <AvatarUsuario
              nombre={`${documento.usuario.nombres} ${documento.usuario.apellidos}`}
              rol={documento.usuario.rol}
              iniciales={getInitials(
                documento.usuario.nombres,
                documento.usuario.apellidos
              )}
            />
            <span
              className='line-clamp-2 min-w-0 text-sm leading-snug text-slate-700 dark:text-slate-300'
              title={`${documento.usuario.nombres} ${documento.usuario.apellidos}`}
            >
              {documento.usuario.nombres} {documento.usuario.apellidos}
            </span>
          </>
        ) : null}
      </div>

      {/* Fecha de emisión; si no se registró, la de subida */}
      <div
        className='hidden w-28 flex-shrink-0 text-sm tabular-nums text-slate-700 dark:text-slate-300 lg:block'
        title={tituloFecha}
      >
        {fechaMostrada}
        {documento.fecha_documento ? null : (
          <span className='block text-slate-500 dark:text-slate-400'>
            de subida
          </span>
        )}
      </div>
      <div className='hidden w-20 flex-shrink-0 text-right text-sm tabular-nums text-slate-600 dark:text-slate-400 lg:block'>
        {formatFileSize(documento.tamano_bytes)}
      </div>

      <div
        className='-mr-2 flex w-20 flex-shrink-0 items-center justify-end md:mr-0'
        onClick={e => e.stopPropagation()}
      >
        <button
          type='button'
          onClick={() => onDownload(documento)}
          className={btnFila}
          title='Descargar'
          aria-label='Descargar documento'
        >
          <Download className='h-4 w-4' />
        </button>

        {/* Menú de opciones con portal - solo visible si tiene algún permiso de acción */}
        {(puedeEditar ||
          puedeArchivar ||
          puedeSubir ||
          puedeEliminar ||
          esAdmin) && (
          <>
            <button
              ref={triggerRef}
              type='button'
              onClick={handleAbrirMenu}
              className={btnFila}
              title='Más opciones'
              aria-label='Más opciones'
            >
              <MoreVertical className='h-4 w-4' />
            </button>

            {menuAbierto &&
              menuPos &&
              createPortal(
                <div
                  ref={menuRef}
                  style={{
                    position: 'fixed',
                    top: menuPos.top,
                    bottom: menuPos.bottom,
                    right: menuPos.right,
                    maxHeight: menuPos.maxHeight,
                    overflowY: 'auto',
                    zIndex: 9999,
                  }}
                  className='min-w-[200px] rounded-xl border border-slate-200 bg-white py-1 shadow-2xl dark:border-slate-700 dark:bg-slate-800'
                >
                  {puedeEditar ? (
                    <button
                      type='button'
                      onClick={e => {
                        e.preventDefault()
                        e.stopPropagation()
                        onToggleImportante(documento)
                        cerrarMenu()
                      }}
                      className='flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700'
                    >
                      <Pin
                        size={15}
                        className={
                          documento.es_importante
                            ? 'fill-current text-[#c62828] dark:text-red-400'
                            : ''
                        }
                      />
                      {documento.es_importante
                        ? 'Quitar anclado'
                        : 'Anclar documento'}
                    </button>
                  ) : null}

                  {onRename && puedeEditar ? (
                    <button
                      type='button'
                      onClick={e => {
                        e.preventDefault()
                        e.stopPropagation()
                        onRename(documento)
                        cerrarMenu()
                      }}
                      className='flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700'
                    >
                      <Edit3 size={15} />
                      Renombrar
                    </button>
                  ) : null}

                  {onMoverACarpeta && !esArchivado && puedeEditar ? (
                    <button
                      type='button'
                      onClick={e => {
                        e.preventDefault()
                        e.stopPropagation()
                        onMoverACarpeta(documento)
                        cerrarMenu()
                      }}
                      className='flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700'
                    >
                      <FolderPlus size={15} />
                      Mover a carpeta
                    </button>
                  ) : null}

                  {puedeEditar ? (
                    <>
                      <div className='my-1 border-t border-slate-100 dark:border-slate-700' />
                      <button
                        type='button'
                        onClick={e => {
                          e.preventDefault()
                          e.stopPropagation()
                          abrirModalEditar()
                        }}
                        className='flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700'
                      >
                        <Edit size={15} />
                        Editar documento
                      </button>
                    </>
                  ) : null}

                  {tieneVersiones && (
                    <>
                      <div className='my-1 border-t border-slate-100 dark:border-slate-700' />
                      <button
                        type='button'
                        onClick={e => {
                          e.preventDefault()
                          e.stopPropagation()
                          abrirModalVersiones()
                        }}
                        className='flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700'
                      >
                        <History size={15} />
                        Ver versiones ({documento.version})
                      </button>
                    </>
                  )}

                  {esDocumentoDeProceso && puedeSubir ? (
                    <>
                      <div className='my-1 border-t border-slate-100 dark:border-slate-700' />
                      <button
                        type='button'
                        onClick={e => {
                          e.preventDefault()
                          e.stopPropagation()
                          abrirModalNuevaVersion()
                        }}
                        className='flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700'
                      >
                        <FileUp size={15} />
                        Nueva versión
                      </button>
                    </>
                  ) : null}

                  {esAdmin && (
                    <>
                      <div className='my-1 border-t border-slate-100 dark:border-slate-700' />
                      <button
                        type='button'
                        onClick={e => {
                          e.preventDefault()
                          e.stopPropagation()
                          abrirModalReemplazar()
                        }}
                        className='flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-amber-600 transition-colors hover:bg-slate-100 dark:text-amber-400 dark:hover:bg-slate-700'
                      >
                        <RefreshCw size={15} />
                        <span>Reemplazar archivo</span>
                        <Crown
                          size={12}
                          className='ml-auto text-amber-500 dark:text-amber-400'
                        />
                      </button>
                    </>
                  )}

                  <div className='my-1 border-t border-slate-100 dark:border-slate-700' />

                  {puedeArchivar ? (
                    <button
                      type='button'
                      onClick={e => {
                        e.preventDefault()
                        e.stopPropagation()
                        onArchive(documento)
                        cerrarMenu()
                      }}
                      className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm transition-colors ${
                        esArchivado
                          ? 'text-emerald-600 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-900/20'
                          : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700'
                      }`}
                    >
                      {esArchivado ? (
                        <RefreshCw size={15} />
                      ) : (
                        <Archive size={15} />
                      )}
                      {esArchivado ? 'Restaurar' : 'Archivar'}
                    </button>
                  ) : null}

                  {!estaProtegido && puedeEliminar && (
                    <>
                      <div className='my-1 border-t border-slate-100 dark:border-slate-700' />
                      <button
                        type='button'
                        onClick={e => {
                          e.preventDefault()
                          e.stopPropagation()
                          cerrarMenu()
                          abrirConfirmacionEliminar(documento, tipoEntidad)
                        }}
                        className='flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20'
                      >
                        <Trash2 size={15} />
                        Eliminar
                      </button>
                    </>
                  )}

                  {estaProtegido && (
                    <div className='px-3 py-2.5'>
                      <div className='flex items-start gap-2'>
                        <Lock
                          size={13}
                          className='mt-0.5 flex-shrink-0 text-emerald-600'
                        />
                        <div>
                          <p className='text-xs font-medium text-emerald-600 dark:text-emerald-400'>
                            Documento protegido
                          </p>
                          <p className='mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400'>
                            Pertenece a un proceso completado.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>,
                document.body
              )}
          </>
        )}
      </div>

      {/* Modales */}
      {modalVersionesAbierto && (
        <DocumentoVersionesModal
          isOpen={modalVersionesAbierto}
          documentoId={documento.id}
          onClose={cerrarModalVersiones}
          onVersionRestaurada={async () => {
            cerrarModalVersiones()
            await onRefresh?.()
          }}
        />
      )}

      {modalNuevaVersionAbierto && (
        <DocumentoNuevaVersionModal
          isOpen={modalNuevaVersionAbierto}
          documento={documento}
          tipoEntidad={tipoEntidad}
          onClose={cerrarModalNuevaVersion}
          onSuccess={async () => {
            cerrarModalNuevaVersion()
            await onRefresh?.()
          }}
        />
      )}

      {modalEditarAbierto && (
        <DocumentoEditarMetadatosModal
          isOpen={modalEditarAbierto}
          documento={documento}
          categorias={categorias}
          tipoEntidad={tipoEntidad}
          moduleName={moduleName}
          onClose={cerrarModalEditar}
          onEditado={async () => {
            cerrarModalEditar()
            await onRefresh?.()
          }}
        />
      )}

      {modalReemplazarAbierto && (
        <DocumentoReemplazarArchivoModal
          isOpen={modalReemplazarAbierto}
          documento={documento}
          tipoEntidad={tipoEntidad}
          moduleName={moduleName}
          onClose={cerrarModalReemplazar}
          onReemplazado={async () => {
            cerrarModalReemplazar()
            await onRefresh?.()
          }}
        />
      )}

      {/* Modal de confirmación de eliminación */}
      {confirmacionEliminar.isOpen && (
        <ConfirmacionModal
          isOpen={confirmacionEliminar.isOpen}
          onClose={cerrarConfirmacionEliminar}
          onConfirm={async () => {
            await ejecutarEliminacion(tipoEntidad, async () => {
              await onRefresh?.()
            })
          }}
          variant={
            confirmacionEliminar.esDocumentoIdentidad
              ? 'warning'
              : confirmacionEliminar.esDocumentoCritico
                ? 'warning'
                : 'danger'
          }
          title={
            confirmacionEliminar.esDocumentoIdentidad
              ? '¿Eliminar documento de identidad?'
              : confirmacionEliminar.esDocumentoCritico
                ? '¿Eliminar documento crítico?'
                : '¿Eliminar documento?'
          }
          message={(() => {
            const notasMsg =
              confirmacionEliminar.notasVinculadas > 0
                ? `\n\nEste documento está vinculado a ${confirmacionEliminar.notasVinculadas === 1 ? '1 nota' : `${confirmacionEliminar.notasVinculadas} notas`} del historial. El vínculo desaparecerá pero las notas se conservarán.`
                : ''

            if (confirmacionEliminar.detectando)
              return 'Verificando el tipo de documento…'
            if (confirmacionEliminar.esDocumentoIdentidad)
              return `Este es el documento de identidad del cliente (cédula o pasaporte).\n\nSin él, no podrán realizarse nuevas asignaciones de vivienda. Se moverá a la papelera y solo un usuario con rol de administrador podrá recuperarlo.${notasMsg}`
            if (confirmacionEliminar.esDocumentoCritico)
              return `Este documento es un requisito obligatorio para el desembolso${
                confirmacionEliminar.entidadAfectada
                  ? ` (${confirmacionEliminar.entidadAfectada})`
                  : ''
              }. Al eliminarlo quedará registrado como pendiente nuevamente.\n\nSe moverán a la papelera ${
                confirmacionEliminar.totalVersiones > 1
                  ? `las ${confirmacionEliminar.totalVersiones} versiones`
                  : 'el documento'
              }. Puede recuperarlos desde administración.${notasMsg}`
            return `Esta acción moverá el documento${
              confirmacionEliminar.totalVersiones > 1
                ? ` y sus ${confirmacionEliminar.totalVersiones} versiones`
                : ''
            } a la papelera. Puede recuperarlo desde el panel de administración.${notasMsg}`
          })()}
          confirmText={
            confirmacionEliminar.esDocumentoIdentidad ||
            confirmacionEliminar.esDocumentoCritico
              ? 'Entiendo, eliminar de todas formas'
              : 'Sí, eliminar'
          }
          isLoading={confirmacionEliminar.detectando || eliminando}
          loadingText={
            confirmacionEliminar.detectando ? 'Verificando…' : 'Eliminando…'
          }
        />
      )}
    </motion.div>
  )
}
