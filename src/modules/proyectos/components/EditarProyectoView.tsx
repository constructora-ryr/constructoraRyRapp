'use client'

import { Building2, Edit3 } from 'lucide-react'

import Link from 'next/link'

import {
  AccordionWizardHero,
  AccordionWizardLayout,
  AccordionWizardNavigation,
  AccordionWizardSection,
  AccordionWizardSuccess,
} from '@/shared/components/accordion-wizard'
import { ConfirmarCambiosModal } from '@/shared/components/modulos/ConfirmarCambiosModal'
import { SectionLoadingSpinner } from '@/shared/components/ui'

import {
  PASOS_PROYECTO_EDICION,
  useEditarProyecto,
} from '../hooks/useEditarProyecto'

import { PasoEstadoFechas, PasoInfoGeneral, PasoManzanas } from './pasos'

interface EditarProyectoViewProps {
  proyectoId: string
  canEdit: boolean
}

export function EditarProyectoView({
  proyectoId,
  canEdit,
}: EditarProyectoViewProps) {
  const {
    isLoading,
    isError,
    proyectoNombre,
    pasos,
    pasoActual,
    getEstadoPaso,
    irSiguiente,
    irAtras,
    irAPaso,
    summaryPaso1,
    summaryPaso2,
    summaryPaso3,
    register,
    errors,
    watch,
    setValue,
    fields,
    handleAgregarManzana,
    handleEliminarManzana,
    manzanasWatch,
    totalManzanas,
    totalViviendas,
    handleSubmit,
    isSubmitting,
    isValidating,
    showSuccess,
    estadoLabels,
    canAgregarManzana,
    mostrarConfirmacion,
    cambiosGenericos,
    categoriasConfig,
    confirmarActualizacion,
    cancelarConfirmacion,
    hayCambios,
    cambiosPorPaso,
  } = useEditarProyecto(proyectoId)

  if (!canEdit) {
    return (
      <div className='flex min-h-screen items-center justify-center'>
        <p className='text-slate-600 dark:text-slate-400'>
          No tienes permisos para editar proyectos.
        </p>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className='flex min-h-screen items-center justify-center'>
        <SectionLoadingSpinner
          label='Cargando datos del proyecto...'
          moduleName='proyectos'
          icon={Building2}
        />
      </div>
    )
  }

  if (isError) {
    return (
      <div className='flex min-h-screen items-center justify-center'>
        <div className='space-y-3 text-center'>
          <p className='text-sm text-red-600 dark:text-red-400'>
            Error al cargar el proyecto. Verifica que el proyecto exista.
          </p>
          <Link
            href='/proyectos'
            className='text-sm font-semibold text-[#c62828] hover:underline dark:text-red-400'
          >
            Volver al listado
          </Link>
        </div>
      </div>
    )
  }

  return (
    <AccordionWizardLayout
      breadcrumbs={[
        { label: 'Proyectos', href: '/proyectos' },
        { label: proyectoNombre || 'Proyecto' },
        { label: 'Editar' },
      ]}
      isSubmitting={isSubmitting}
      submitLoadingLabel='Actualizando proyecto…'
    >
      {/* Hero Header */}
      <AccordionWizardHero
        icon={Edit3}
        title='Editar proyecto'
        subtitle={`Actualiza la información del proyecto${proyectoNombre ? ` "${proyectoNombre}"` : ''}.`}
        estimatedTime='~3 minutos'
        totalSteps={PASOS_PROYECTO_EDICION.length}
        currentStep={pasoActual}
      />

      {/* Paso 1: Información General */}
      <AccordionWizardSection
        status={getEstadoPaso(1)}
        stepNumber={1}
        title={pasos[0].title}
        description={pasos[0].description}
        icon={pasos[0].icon}
        fieldCount={{ required: 5, optional: 0 }}
        summaryItems={summaryPaso1}
        onEdit={() => irAPaso(1)}
        changeCount={cambiosPorPaso.paso1}
      >
        <PasoInfoGeneral
          register={register}
          errors={errors}
          watch={watch}
          setValue={setValue}
        />
        <AccordionWizardNavigation
          isFirst
          isLast={false}
          isValidating={pasoActual === 1 && isValidating}
          onBack={irAtras}
          onNext={irSiguiente}
        />
      </AccordionWizardSection>

      {/* Paso 2: Estado y Fechas */}
      <AccordionWizardSection
        status={getEstadoPaso(2)}
        stepNumber={2}
        title={pasos[1].title}
        description={pasos[1].description}
        icon={pasos[1].icon}
        fieldCount={{ required: 1, optional: 2 }}
        summaryItems={summaryPaso2}
        onEdit={() => irAPaso(2)}
        changeCount={cambiosPorPaso.paso2}
      >
        <PasoEstadoFechas
          register={register}
          errors={errors}
          estadoLabels={estadoLabels}
        />
        <AccordionWizardNavigation
          isFirst={false}
          isLast={false}
          isValidating={pasoActual === 2 && isValidating}
          onBack={irAtras}
          onNext={irSiguiente}
        />
      </AccordionWizardSection>

      {/* Paso 3: Manzanas */}
      <AccordionWizardSection
        status={getEstadoPaso(3)}
        stepNumber={3}
        title={pasos[2].title}
        description={pasos[2].description}
        icon={pasos[2].icon}
        fieldCount={{ required: 1, optional: 0 }}
        summaryItems={summaryPaso3}
        onEdit={() => irAPaso(3)}
        changeCount={cambiosPorPaso.paso3}
      >
        <PasoManzanas
          register={register}
          errors={errors}
          fields={fields}
          manzanasWatch={manzanasWatch}
          totalManzanas={totalManzanas}
          totalViviendas={totalViviendas}
          onAgregar={handleAgregarManzana}
          onEliminar={handleEliminarManzana}
          canAgregar={canAgregarManzana}
        />
        <AccordionWizardNavigation
          isFirst={false}
          isLast
          isSubmitting={isSubmitting}
          isValidating={pasoActual === 3 && isValidating}
          submitLabel='Actualizar proyecto'
          disableSubmit={!hayCambios}
          disableSubmitMessage='Realiza cambios en el proyecto para habilitar la actualización.'
          onBack={irAtras}
          onNext={irSiguiente}
          onSubmit={handleSubmit}
        />
      </AccordionWizardSection>

      {/* Modal de confirmación de cambios (sólo confirmar, no loading) */}
      <ConfirmarCambiosModal
        isOpen={mostrarConfirmacion}
        onClose={cancelarConfirmacion}
        onConfirm={confirmarActualizacion}
        cambios={cambiosGenericos}
        categoriasConfig={categoriasConfig}
        moduleName='proyectos'
        tituloEntidad={`Proyecto${proyectoNombre ? ` "${proyectoNombre}"` : ''}`}
      />

      {/* Animación de éxito (cubre el formulario tras guardar) */}
      <AccordionWizardSuccess
        isVisible={showSuccess}
        title='¡Proyecto actualizado!'
        subtitle='Redirigiendo al listado de proyectos...'
      />
    </AccordionWizardLayout>
  )
}
