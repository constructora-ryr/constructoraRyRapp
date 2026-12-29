'use client'

import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertCircle,
  AlertTriangle,
  Calendar,
  FileCheck,
  Folder,
  Loader2,
  Save,
  X,
} from 'lucide-react'

import {
  AccordionWizardField,
  AccordionWizardTextarea,
} from '@/shared/components/accordion-wizard'
import { FormSelect } from '@/shared/components/ui/form-select'
import { type ModuleName } from '@/shared/config/module-themes'
import { cn } from '@/shared/utils/helpers'

import { useDocumentoEditarMetadatosModal } from '../../hooks/useDocumentoEditarMetadatosModal'
import type {
  CategoriaDocumento,
  DocumentoProyecto,
  TipoEntidad,
} from '../../types'

import { ConfirmarCambiosDocumentoModal } from './ConfirmarCambiosDocumentoModal'

interface DocumentoEditarMetadatosModalProps {
  isOpen: boolean
  documento: DocumentoProyecto
  categorias: CategoriaDocumento[]
  tipoEntidad?: TipoEntidad
  moduleName?: ModuleName
  onClose: () => void
  onEditado?: () => void | Promise<void>
}

export function DocumentoEditarMetadatosModal({
  isOpen,
  documento,
  categorias,
  tipoEntidad = 'proyecto',
  moduleName = 'proyectos',
  onClose,
  onEditado,
}: DocumentoEditarMetadatosModalProps) {
  const {
    titulo,
    setTitulo,
    descripcion,
    setDescripcion,
    categoriaId,
    setCategoriaId,
    fechaDocumento,
    setFechaDocumento,
    fechaVencimiento,
    setFechaVencimiento,
    mostrarConfirmacionCerrar,
    mostrarConfirmacionGuardar,
    setMostrarConfirmacionGuardar,
    editando,
    hayCambios,
    resumenCambios,
    handleSubmit,
    confirmarGuardar,
    handleClose,
    confirmarCerrar,
    cancelarCerrar,
  } = useDocumentoEditarMetadatosModal({
    isOpen,
    documento,
    categorias,
    tipoEntidad,
    onClose,
    onEditado,
  })

  if (!isOpen) return null

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <div
            key='modal-editar-documento'
            className='fixed inset-0 z-50 flex items-center justify-center p-4'
          >
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleClose}
              className='absolute inset-0 bg-slate-950/70'
            />

            {/* Modal */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              onClick={e => e.stopPropagation()}
              className='relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl dark:bg-slate-900'
            >
              {/* Header */}
              <div className='sticky top-0 z-10 flex items-center justify-between bg-gradient-to-br from-[#d42f2f] via-[#c62828] to-[#8e1620] px-5 py-4 sm:px-6'>
                <div className='flex items-center gap-3'>
                  <FileCheck size={20} className='text-white' />
                  <div>
                    <h2 className='font-[family-name:var(--font-jakarta)] text-lg font-bold text-white'>
                      Editar documento
                    </h2>
                    <p className='mt-0.5 text-sm text-white/90'>
                      Cambia los datos sin cambiar el archivo
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleClose}
                  disabled={editando}
                  className='flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg text-white/90 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-50'
                >
                  <X size={20} />
                </button>
              </div>

              {/* Formulario */}
              <form onSubmit={handleSubmit} className='p-6'>
                <div className='mb-6 space-y-4'>
                  {/* Titulo */}
                  <AccordionWizardField
                    label='Título del documento'
                    moduleName={moduleName}
                    required
                    minLength={3}
                    maxLength={200}
                    value={titulo}
                    onChange={e => setTitulo(e.target.value)}
                    disabled={editando}
                  />

                  {/* Descripcion */}
                  <AccordionWizardTextarea
                    label='Descripción (opcional)'
                    moduleName={moduleName}
                    rows={2}
                    maxLength={1000}
                    value={descripcion}
                    onChange={e => setDescripcion(e.target.value)}
                    disabled={editando}
                  />

                  {/* Categoria */}
                  <div>
                    <label className='mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-700 dark:text-slate-300'>
                      <Folder size={14} />
                      Categoría
                    </label>
                    <FormSelect
                      value={categoriaId}
                      onChange={e => setCategoriaId(e.target.value)}
                      disabled={editando}
                      className={cn(
                        'w-full rounded-lg border bg-white px-4 py-2.5 text-sm transition-colors dark:bg-slate-900',
                        'focus:outline-none',
                        'disabled:opacity-50',
                        'border-slate-300 focus:border-[#c62828] focus:ring-2 focus:ring-[#c62828]/20 dark:border-slate-600',
                        'text-slate-900 dark:text-slate-100'
                      )}
                    >
                      <option value=''>Sin categoría</option>
                      {categorias.map(cat => (
                        <option key={cat.id} value={cat.id}>
                          {cat.nombre}
                        </option>
                      ))}
                    </FormSelect>
                  </div>

                  {/* Fechas */}
                  <div className='grid grid-cols-1 gap-3 md:grid-cols-2'>
                    <div>
                      <label className='mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-700 dark:text-slate-300'>
                        <Calendar size={12} />
                        Fecha del documento
                      </label>
                      <input
                        type='date'
                        value={fechaDocumento}
                        onChange={e => setFechaDocumento(e.target.value)}
                        disabled={editando}
                        className={cn(
                          'w-full rounded-lg border bg-white px-4 py-2.5 text-sm transition-colors dark:bg-slate-900',
                          'focus:outline-none disabled:opacity-50',
                          'border-slate-300 focus:border-[#c62828] focus:ring-2 focus:ring-[#c62828]/20 dark:border-slate-600'
                        )}
                      />
                    </div>
                    <div>
                      <label className='mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-700 dark:text-slate-300'>
                        <AlertCircle size={12} />
                        Vencimiento
                      </label>
                      <input
                        type='date'
                        value={fechaVencimiento}
                        onChange={e => setFechaVencimiento(e.target.value)}
                        disabled={editando}
                        min={fechaDocumento || undefined}
                        className={cn(
                          'w-full rounded-lg border bg-white px-4 py-2.5 text-sm transition-colors dark:bg-slate-900',
                          'focus:outline-none disabled:opacity-50',
                          'border-slate-300 focus:border-[#c62828] focus:ring-2 focus:ring-[#c62828]/20 dark:border-slate-600'
                        )}
                      />
                      {!fechaVencimiento ? (
                        <p className='mt-1 text-sm text-slate-600 dark:text-slate-400'>
                          Solo si expira
                        </p>
                      ) : null}
                    </div>
                  </div>
                </div>

                {/* Botones */}
                <div className='flex gap-3'>
                  <button
                    type='button'
                    onClick={handleClose}
                    disabled={editando}
                    className='flex min-h-11 flex-1 items-center justify-center rounded-lg border border-slate-300 px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800'
                  >
                    Cancelar
                  </button>
                  <div className='group relative flex-1'>
                    <button
                      type='submit'
                      disabled={editando || !titulo.trim() || !hayCambios}
                      className='flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#c62828] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#a81f22] disabled:cursor-not-allowed disabled:opacity-50'
                    >
                      {editando ? (
                        <>
                          <Loader2 size={16} className='animate-spin' />
                          Guardando...
                        </>
                      ) : (
                        <>
                          <Save size={16} />
                          Guardar cambios
                        </>
                      )}
                    </button>
                    {!hayCambios && !editando ? (
                      <div className='pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-slate-900 px-3 py-1.5 text-sm text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 dark:bg-slate-700'>
                        No hay cambios para guardar
                        <div className='absolute left-1/2 top-full -mt-1 -translate-x-1/2 border-4 border-transparent border-t-slate-900 dark:border-t-slate-700' />
                      </div>
                    ) : null}
                  </div>
                </div>
              </form>
            </motion.div>

            {/* Sub-modal: Confirmar descartar cambios */}
            <AnimatePresence>
              {mostrarConfirmacionCerrar ? (
                <motion.div
                  key='modal-confirmar-cerrar'
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className='absolute inset-0 z-10 flex items-center justify-center p-4'
                >
                  <div
                    className='absolute inset-0 bg-slate-950/50'
                    onClick={cancelarCerrar}
                  />
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    onClick={e => e.stopPropagation()}
                    className='relative w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-800'
                  >
                    <div className='flex items-start gap-4'>
                      <AlertTriangle className='mt-1 h-5 w-5 flex-shrink-0 text-amber-600 dark:text-amber-400' />
                      <div className='flex-1'>
                        <h3 className='mb-2 text-lg font-semibold text-slate-900 dark:text-white'>
                          ¿Descartar los cambios?
                        </h3>
                        <p className='text-sm text-slate-600 dark:text-slate-400'>
                          Tienes cambios sin guardar. Si cierras ahora, se
                          perderán.
                        </p>
                      </div>
                    </div>
                    <div className='mt-6 flex gap-3'>
                      <button
                        onClick={cancelarCerrar}
                        className='flex-1 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition-all hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700/50'
                      >
                        Continuar editando
                      </button>
                      <button
                        onClick={confirmarCerrar}
                        className='flex-1 rounded-lg bg-[#c62828] px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-[#a81f22]'
                      >
                        Descartar cambios
                      </button>
                    </div>
                  </motion.div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        )}
      </AnimatePresence>

      {/* Modal: Confirmar guardar cambios */}
      <ConfirmarCambiosDocumentoModal
        isOpen={mostrarConfirmacionGuardar}
        onClose={() => setMostrarConfirmacionGuardar(false)}
        onConfirm={confirmarGuardar}
        cambios={resumenCambios}
        isLoading={editando}
        nombreCategoria={categorias.find(c => c.id === categoriaId)?.nombre}
      />
    </>
  )
}
