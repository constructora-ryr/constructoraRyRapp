/**
 * PasoLinderosNuevo — Paso 2: los cuatro linderos de la casa, cada uno con su
 * punto cardinal en color. Se usa en crear y en editar.
 */

'use client'

import type { FieldErrors, UseFormRegister } from 'react-hook-form'

import { cn } from '@/lib/utils'
import { CAMPO } from '@/shared/components/accordion-wizard'

import { LINDEROS } from '../constants/linderos'
import type { ViviendaSchemaType } from '../schemas/vivienda.schemas'

import { ErrorCampo } from './formulario/piezas'

export function PasoLinderosNuevo({
  register,
  errors,
}: {
  register: UseFormRegister<ViviendaSchemaType>
  errors: FieldErrors<ViviendaSchemaType>
}) {
  return (
    <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
      {LINDEROS.map(l => {
        const error = errors[l.campo]?.message
        return (
          <div key={l.campo}>
            <label
              htmlFor={l.campo}
              className={cn(CAMPO.etiqueta, 'flex items-center gap-2')}
            >
              <span
                className={cn(
                  'flex h-6 min-w-6 items-center justify-center rounded-md bg-gradient-to-br px-1 text-xs font-bold text-white',
                  l.color
                )}
              >
                {l.letra}
              </span>
              <span>
                Lindero {l.nombre.toLowerCase()}
                <span className={CAMPO.obligatorio}>*</span>
              </span>
            </label>
            <textarea
              {...register(l.campo)}
              id={l.campo}
              rows={2}
              placeholder={`Ej: ${l.ejemplo}`}
              className={cn(
                CAMPO.control,
                'block resize-y',
                error && CAMPO.controlError
              )}
            />
            <ErrorCampo mensaje={error} />
          </div>
        )
      })}
    </div>
  )
}
