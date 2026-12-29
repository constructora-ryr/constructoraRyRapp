/**
 * PasoContacto — Paso 2: cómo contactar al cliente y dónde vive.
 * La regla "al menos teléfono o correo" se ve arriba y cambia a verde al
 * cumplirse. Departamento → ciudad en cascada (datos locales).
 * Se usa en crear y en editar.
 */

'use client'

import { useEffect, useMemo } from 'react'

import { CheckCircle2, Info, Mail, MapPin, Phone } from 'lucide-react'
import type {
  FieldErrors,
  Path,
  PathValue,
  UseFormRegister,
  UseFormSetValue,
  UseFormWatch,
} from 'react-hook-form'

import {
  AVISO,
  AccordionWizardField,
  AccordionWizardSelect,
} from '@/shared/components/accordion-wizard'
import {
  getCiudadesPorDepartamento,
  getDepartamentos,
} from '@/shared/data/colombia-locations'

import type { ClienteAccordionFormValues } from './cliente-accordion-form.types'

interface PasoContactoProps<T extends ClienteAccordionFormValues> {
  register: UseFormRegister<T>
  errors: FieldErrors<T>
  watch: UseFormWatch<T>
  setValue: UseFormSetValue<T>
}

function Bloque({
  icon: Icon,
  titulo,
  children,
}: {
  icon: typeof Phone
  titulo: string
  children: React.ReactNode
}) {
  return (
    <section className='space-y-4'>
      <h3 className='flex items-center gap-2 border-b border-slate-200 pb-2 text-sm font-semibold text-slate-900 dark:border-slate-700/60 dark:text-white'>
        <Icon
          className='h-4 w-4 text-slate-500 dark:text-slate-400'
          aria-hidden
        />
        {titulo}
      </h3>
      {children}
    </section>
  )
}

export function PasoContacto<T extends ClienteAccordionFormValues>({
  register,
  errors,
  watch,
  setValue,
}: PasoContactoProps<T>) {
  const campo = (c: keyof ClienteAccordionFormValues) => c as Path<T>
  const telefono = ((watch(campo('telefono')) as string) || '').trim()
  const email = ((watch(campo('email')) as string) || '').trim()
  const departamento = (watch(campo('departamento')) as string) || ''
  const ciudad = (watch(campo('ciudad')) as string) || ''
  const tieneContacto = !!telefono || !!email

  const departamentos = useMemo(() => getDepartamentos(), [])
  const ciudades = useMemo(
    () => (departamento ? getCiudadesPorDepartamento(departamento) : []),
    [departamento]
  )

  // Si la ciudad no pertenece al nuevo departamento, se limpia
  useEffect(() => {
    if (ciudad && departamento && !ciudades.includes(ciudad))
      setValue(campo('ciudad'), '' as PathValue<T, Path<T>>)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [departamento])

  return (
    <div className='space-y-6'>
      <Bloque icon={Phone} titulo='Medios de contacto'>
        <p className={tieneContacto ? AVISO.verde : AVISO.ambar}>
          {tieneContacto ? (
            <CheckCircle2 className='mt-px h-4 w-4 flex-shrink-0' />
          ) : (
            <Info className='mt-px h-4 w-4 flex-shrink-0' />
          )}
          {tieneContacto
            ? 'Listo: el cliente tiene al menos un medio de contacto.'
            : 'Obligatorio: escribe al menos un teléfono o un correo (pueden ser los dos).'}
        </p>
        <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
          <AccordionWizardField
            {...register(campo('telefono'))}
            label='Teléfono celular'
            icon={Phone}
            type='tel'
            inputMode='tel'
            autoComplete='off'
            error={errors.telefono?.message as string}
          />
          <AccordionWizardField
            {...register(campo('email'))}
            label='Correo electrónico'
            icon={Mail}
            ayuda='Sin tildes ni ñ (ej: londono@gmail.com)'
            type='email'
            inputMode='email'
            autoComplete='off'
            error={errors.email?.message as string}
          />
        </div>
        <AccordionWizardField
          {...register(campo('telefono_alternativo'))}
          label='Otro teléfono (opcional)'
          icon={Phone}
          type='tel'
          inputMode='tel'
          autoComplete='off'
          error={errors.telefono_alternativo?.message as string}
        />
      </Bloque>

      <Bloque icon={MapPin} titulo='Dónde vive'>
        <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
          <AccordionWizardSelect
            {...register(campo('departamento'))}
            label='Departamento'
            required
            error={errors.departamento?.message as string}
          >
            {departamentos.map(d => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </AccordionWizardSelect>
          <AccordionWizardSelect
            {...register(campo('ciudad'))}
            label='Ciudad / municipio'
            required
            disabled={!departamento}
            error={errors.ciudad?.message as string}
          >
            <option value='' disabled hidden>
              {departamento ? 'Selecciona…' : 'Primero elige el departamento'}
            </option>
            {ciudades.map(c => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </AccordionWizardSelect>
        </div>
        <AccordionWizardField
          {...register(campo('direccion'))}
          label='Dirección (opcional)'
          icon={MapPin}
          autoComplete='off'
          error={errors.direccion?.message as string}
        />
      </Bloque>
    </div>
  )
}
