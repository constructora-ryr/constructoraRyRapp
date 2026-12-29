'use client'

import { motion } from 'framer-motion'
import { Lock, Plus, Trash2 } from 'lucide-react'
import type {
  FieldArrayWithId,
  FieldErrors,
  UseFormRegister,
} from 'react-hook-form'

import { cn } from '@/lib/utils'
import {
  AVISO,
  AccordionWizardField,
  BOTONES,
  CAMPO,
  fieldStaggerAnim,
} from '@/shared/components/accordion-wizard'

import type { ProyectoFormSchema } from '../../hooks/useProyectosForm'

interface ManzanaFormValues {
  id?: string
  nombre: string
  totalViviendas: number
  cantidadViviendasCreadas?: number
  esEditable?: boolean
  motivoBloqueado?: string
}

interface PasoManzanasProps {
  register: UseFormRegister<ProyectoFormSchema>
  errors: FieldErrors
  fields: FieldArrayWithId[]
  manzanasWatch: ManzanaFormValues[]
  totalManzanas: number
  totalViviendas: number
  onAgregar: () => void
  onEliminar: (index: number) => void
  canAgregar?: boolean
}

/**
 * Paso 3: Manzanas (array dinámico de manzana: nombre + totalViviendas)
 *
 * Reglas de negocio:
 * - Manzana con viviendas creadas (esEditable=false): no se puede eliminar (lock icon)
 * - totalViviendas no puede bajarse por debajo de cantidadViviendasCreadas (validado en schema)
 * - Siempre se puede agregar nuevas manzanas (hasta máximo 20)
 * - El nombre de la manzana siempre es editable
 */
export function PasoManzanas({
  register,
  errors,
  fields,
  manzanasWatch,
  totalManzanas,
  totalViviendas,
  onAgregar,
  onEliminar,
  canAgregar = true,
}: PasoManzanasProps) {
  const manzanasErrors = errors.manzanas as
    | (Record<string, { message?: string }>[] & { message?: string })
    | undefined

  return (
    <div className='space-y-4'>
      <p className='text-sm text-slate-700 dark:text-slate-300'>
        <strong className='font-semibold tabular-nums text-slate-900 dark:text-white'>
          {totalManzanas}
        </strong>{' '}
        {totalManzanas === 1 ? 'manzana' : 'manzanas'} ·{' '}
        <strong className='font-semibold tabular-nums text-slate-900 dark:text-white'>
          {totalViviendas}
        </strong>{' '}
        {totalViviendas === 1 ? 'vivienda' : 'viviendas'} en total
      </p>

      {/* Manzanas existentes */}
      <div className='space-y-3'>
        {fields.map((field, index) => {
          const manzanaData = manzanasWatch[index]
          const estaBloqueada = manzanaData?.esEditable === false
          const viviendasCreadas = manzanaData?.cantidadViviendasCreadas ?? 0

          return (
            <motion.div
              key={field.id}
              {...fieldStaggerAnim(index + 1)}
              className='flex items-start gap-2 rounded-lg p-3 ring-1 ring-slate-200 dark:ring-slate-700 sm:gap-3 sm:p-4'
            >
              <div className='min-w-0 flex-1 space-y-3'>
                <div className='grid grid-cols-1 gap-3 sm:grid-cols-2'>
                  <AccordionWizardField
                    label={`Nombre de la manzana ${index + 1}`}
                    required
                    error={manzanasErrors?.[index]?.nombre?.message}
                    {...register(`manzanas.${index}.nombre`)}
                  />
                  <AccordionWizardField
                    label='Cantidad de viviendas'
                    type='number'
                    required
                    error={manzanasErrors?.[index]?.totalViviendas?.message}
                    {...register(`manzanas.${index}.totalViviendas`, {
                      valueAsNumber: true,
                    })}
                  />
                </div>

                {viviendasCreadas > 0 || estaBloqueada ? (
                  <p className={AVISO.gris}>
                    <Lock className='mt-px h-4 w-4 flex-shrink-0' aria-hidden />
                    <span>
                      {viviendasCreadas > 0
                        ? `Ya tiene ${viviendasCreadas} vivienda${viviendasCreadas !== 1 ? 's' : ''} creada${viviendasCreadas !== 1 ? 's' : ''}: la cantidad no puede ser menor. `
                        : null}
                      {estaBloqueada
                        ? manzanaData.motivoBloqueado ||
                          'No se puede eliminar porque tiene viviendas creadas.'
                        : null}
                    </span>
                  </p>
                ) : null}
              </div>

              {!estaBloqueada && fields.length > 1 ? (
                <button
                  type='button'
                  onClick={() => onEliminar(index)}
                  className='mt-6 flex h-11 w-10 flex-shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-red-50 hover:text-[#c62828] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c62828] dark:text-slate-400 dark:hover:bg-red-500/10 dark:hover:text-red-400'
                  aria-label={`Eliminar manzana ${index + 1}`}
                >
                  <Trash2 className='h-4 w-4' />
                </button>
              ) : null}
            </motion.div>
          )
        })}
      </div>

      {/* Error global de manzanas */}
      {typeof manzanasErrors?.message === 'string' ? (
        <p role='alert' className={CAMPO.error}>
          {manzanasErrors.message}
        </p>
      ) : null}

      {/* Agregar manzana */}
      <div className='space-y-1.5'>
        <button
          type='button'
          onClick={onAgregar}
          disabled={!canAgregar}
          className={cn(BOTONES.secundario, 'w-full')}
        >
          <Plus className='h-4 w-4' />
          Agregar manzana
        </button>
        {!canAgregar ? (
          <p className='text-center text-[13px] text-slate-600 dark:text-slate-400'>
            Límite de 20 manzanas alcanzado
          </p>
        ) : null}
      </div>
    </div>
  )
}
