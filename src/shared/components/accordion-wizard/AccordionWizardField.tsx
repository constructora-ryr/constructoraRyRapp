'use client'

import {
  Children,
  forwardRef,
  isValidElement,
  useId,
  type ReactNode,
} from 'react'

import { motion } from 'framer-motion'
import { AlertCircle, ChevronDown } from 'lucide-react'

import { cn } from '@/lib/utils'

import { errorShakeAnim } from './accordion-wizard.animations'
import { CAMPO } from './accordion-wizard.styles'
import type {
  AccordionWizardFieldProps,
  AccordionWizardSelectProps,
  AccordionWizardTextareaProps,
} from './accordion-wizard.types'

const OPCIONAL = ' (opcional)'

/** Etiqueta encima, control y debajo el error o la ayuda */
function Marco({
  id,
  label,
  required,
  extra,
  ayuda,
  error,
  children,
}: {
  id: string
  label: string
  required?: boolean
  extra?: ReactNode
  ayuda?: ReactNode
  error?: string
  children: ReactNode
}) {
  // "Dirección (opcional)": lo opcional va en gris, sin competir con el nombre
  const opcional = label.endsWith(OPCIONAL)

  return (
    <motion.div
      animate={error ? errorShakeAnim.animate : undefined}
      transition={error ? errorShakeAnim.transition : undefined}
    >
      <div className='flex items-baseline justify-between gap-2'>
        <label htmlFor={id} className={CAMPO.etiqueta}>
          {opcional ? label.slice(0, -OPCIONAL.length) : label}
          {opcional ? <span className={CAMPO.opcional}>{OPCIONAL}</span> : null}
          {required ? <span className={CAMPO.obligatorio}>*</span> : null}
        </label>
        {extra}
      </div>
      {children}
      {error ? (
        <p id={`${id}-error`} role='alert' className={CAMPO.error}>
          <AlertCircle className='mt-px h-4 w-4 flex-shrink-0' aria-hidden />
          {error}
        </p>
      ) : null}
      {ayuda ? <div className={CAMPO.ayuda}>{ayuda}</div> : null}
    </motion.div>
  )
}

/** id del control (sirve para enlazar la etiqueta) y sus atributos de error */
function useControl(id?: string, name?: string, error?: string) {
  const generado = useId()
  const propio = id ?? name ?? generado
  return {
    id: propio,
    'aria-invalid': error ? (true as const) : undefined,
    'aria-describedby': error ? `${propio}-error` : undefined,
  }
}

export const AccordionWizardField = forwardRef<
  HTMLInputElement,
  AccordionWizardFieldProps
>(function AccordionWizardField(
  {
    label,
    type = 'text',
    error,
    required,
    extra,
    ayuda,
    icon: Icono,
    id,
    className,
    ...rest
  },
  ref
) {
  const control = useControl(id, rest.name, error)
  return (
    <Marco id={control.id} {...{ label, required, extra, ayuda, error }}>
      <div className='relative'>
        {Icono ? <Icono className={CAMPO.icono} aria-hidden /> : null}
        <input
          ref={ref}
          type={type}
          {...rest}
          {...control}
          className={cn(
            CAMPO.control,
            Icono && CAMPO.conIcono,
            error && CAMPO.controlError,
            className
          )}
        />
      </div>
    </Marco>
  )
})

export const AccordionWizardSelect = forwardRef<
  HTMLSelectElement,
  AccordionWizardSelectProps
>(function AccordionWizardSelect(
  { label, error, required, ayuda, children, id, className, ...rest },
  ref
) {
  const control = useControl(id, rest.name, error)
  // Si las opciones ya traen una vacía ("Aún no tiene casa"), se respeta
  const traeVacia = Children.toArray(children).some(
    c => isValidElement<{ value?: string }>(c) && c.props.value === ''
  )
  return (
    <Marco id={control.id} {...{ label, required, ayuda, error }}>
      <div className='relative'>
        <select
          ref={ref}
          required={required}
          {...rest}
          {...control}
          className={cn(
            CAMPO.control,
            'appearance-none pr-10 required:invalid:text-slate-500 dark:required:invalid:text-slate-400',
            error && CAMPO.controlError,
            className
          )}
        >
          {traeVacia ? null : (
            <option value='' disabled hidden>
              Selecciona…
            </option>
          )}
          {children}
        </select>
        <ChevronDown
          aria-hidden
          className='pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500 dark:text-slate-400'
        />
      </div>
    </Marco>
  )
})

export const AccordionWizardTextarea = forwardRef<
  HTMLTextAreaElement,
  AccordionWizardTextareaProps
>(function AccordionWizardTextarea(
  { label, error, required, ayuda, id, className, ...rest },
  ref
) {
  const control = useControl(id, rest.name, error)
  return (
    <Marco id={control.id} {...{ label, required, ayuda, error }}>
      <textarea
        ref={ref}
        rows={3}
        {...rest}
        {...control}
        className={cn(
          CAMPO.control,
          'block resize-y',
          error && CAMPO.controlError,
          className
        )}
      />
    </Marco>
  )
})
