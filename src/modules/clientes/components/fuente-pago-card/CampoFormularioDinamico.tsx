/**
 * Componente: Campo de Formulario Dinámico
 *
 * Renderiza diferentes tipos de campos según la configuración.
 * Soporta validación, ayuda contextual y diseño responsive.
 *
 * @version 1.0 - Sistema Modular de Campos
 */

'use client'

import { forwardRef } from 'react'

import { AlertCircle } from 'lucide-react'

import { cn } from '@/lib/utils'
import {
  useBancos,
  useCajas,
} from '@/modules/configuracion/hooks/useEntidadesFinancierasParaFuentes'
import type {
  CampoConfig,
  ValorCampo,
} from '@/modules/configuracion/types/campos-dinamicos.types'
import { CAMPO } from '@/shared/components/accordion-wizard/accordion-wizard.styles'
import { FormSelect } from '@/shared/components/ui/form-select'

import { EntidadCombobox } from './EntidadCombobox'

// ============================================
// PROPS
// ============================================

interface CampoFormularioDinamicoProps {
  /** Configuración del campo */
  config: CampoConfig

  /** Valor actual */
  value: ValorCampo

  /** Callback de cambio */
  onChange: (valor: ValorCampo) => void

  /**
   * Callback exclusivo para campos select_banco/select_caja.
   * Recibe el UUID (id) y el nombre (label) de la entidad seleccionada
   * para poder normalizar entidad_financiera_id en la BD.
   */
  onEntidadSeleccionada?: (id: string, label: string) => void

  /** Mensaje de error */
  error?: string

  /** Deshabilitar campo */
  disabled?: boolean

  /** Clase CSS adicional */
  className?: string
}

// ============================================
// COMPONENTE
// ============================================

export const CampoFormularioDinamico = forwardRef<
  HTMLInputElement,
  CampoFormularioDinamicoProps
>(
  (
    {
      config,
      value,
      onChange,
      onEntidadSeleccionada,
      error,
      disabled = false,
      className = '',
    },
    ref
  ) => {
    // ============================================
    // HOOKS
    // ============================================

    const { bancos, isLoading: cargandoBancos } = useBancos()
    const { cajas, isLoading: cargandoCajas } = useCajas()

    // ============================================
    // CLASES BASE
    // ============================================

    const baseInputClasses = cn(
      CAMPO.control,
      error && CAMPO.controlError,
      className
    )

    // ============================================
    // RENDERIZADO POR TIPO
    // ============================================

    const renderField = () => {
      switch (config.tipo) {
        // ======== TEXTO SIMPLE ========
        case 'text':
          return (
            <input
              ref={ref}
              type='text'
              value={(value as string) || ''}
              onChange={e => onChange(e.target.value)}
              placeholder={config.placeholder}
              disabled={disabled}
              required={config.requerido}
              pattern={config.pattern}
              className={baseInputClasses}
            />
          )

        // ======== ÁREA DE TEXTO ========
        case 'textarea':
          return (
            <textarea
              value={(value as string) || ''}
              onChange={e => onChange(e.target.value)}
              placeholder={config.placeholder}
              disabled={disabled}
              required={config.requerido}
              rows={3}
              className={cn(baseInputClasses, 'block resize-y')}
            />
          )

        // ======== NÚMERO ========
        case 'number':
          return (
            <input
              ref={ref}
              type='number'
              value={(value as number) || ''}
              onChange={e =>
                onChange(e.target.value ? Number(e.target.value) : null)
              }
              placeholder={config.placeholder}
              disabled={disabled}
              required={config.requerido}
              min={config.min}
              max={config.max}
              className={baseInputClasses}
            />
          )

        // ======== MONEDA ========
        case 'currency':
          return (
            <div className='relative'>
              <span className='absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-600 dark:text-slate-400'>
                $
              </span>
              <input
                ref={ref}
                type='text'
                inputMode='numeric'
                value={formatCurrency(value as number)}
                onChange={e => {
                  const numero = parseCurrency(e.target.value)
                  onChange(numero)
                }}
                placeholder={config.placeholder}
                disabled={disabled}
                required={config.requerido}
                className={cn(baseInputClasses, 'pl-7')}
              />
            </div>
          )

        // ======== FECHA ========
        case 'date':
          return (
            <input
              ref={ref}
              type='date'
              value={(value as string) || ''}
              onChange={e => onChange(e.target.value)}
              disabled={disabled}
              required={config.requerido}
              className={baseInputClasses}
            />
          )

        // ======== SELECT BANCO ========
        case 'select_banco':
          return (
            <EntidadCombobox
              opciones={bancos}
              value={(value as string) || ''}
              onChange={v => onChange(v)}
              onSelectOption={opt =>
                onEntidadSeleccionada?.(opt.value, opt.label)
              }
              disabled={disabled || cargandoBancos}
              loading={cargandoBancos}
              placeholder={config.placeholder || 'Buscar banco...'}
              error={!!error}
            />
          )

        // ======== SELECT CAJA ========
        case 'select_caja':
          return (
            <EntidadCombobox
              opciones={cajas}
              value={(value as string) || ''}
              onChange={v => onChange(v)}
              onSelectOption={opt =>
                onEntidadSeleccionada?.(opt.value, opt.label)
              }
              disabled={disabled || cargandoCajas}
              loading={cargandoCajas}
              placeholder={
                config.placeholder || 'Buscar caja de compensación...'
              }
              error={!!error}
            />
          )

        // ======== SELECT CUSTOM ========
        case 'select_custom':
          return (
            <FormSelect
              value={(value as string) || ''}
              onChange={e => onChange(e.target.value)}
              disabled={disabled}
              required={config.requerido}
              className={baseInputClasses}
            >
              <option value=''>{config.placeholder || 'Seleccionar...'}</option>
              {config.opciones?.map(opcion => (
                <option key={opcion.value} value={opcion.value}>
                  {opcion.label}
                </option>
              ))}
            </FormSelect>
          )

        // ======== CHECKBOX ========
        case 'checkbox':
          return (
            <label className='flex cursor-pointer items-center gap-2'>
              <input
                ref={ref}
                type='checkbox'
                checked={(value as boolean) || false}
                onChange={e => onChange(e.target.checked)}
                disabled={disabled}
                className='h-4 w-4 rounded border border-slate-300 accent-[#c62828] focus:ring-2 focus:ring-[#c62828]/20 dark:border-slate-600'
              />
              <span className='text-sm font-medium text-slate-700 dark:text-slate-300'>
                {config.label}
              </span>
            </label>
          )

        // ======== DEFAULT ========
        default:
          return (
            <div className='rounded-lg border border-amber-200 bg-amber-50 p-3 dark:border-amber-800 dark:bg-amber-900/20'>
              <p className='text-[13px] text-amber-600 dark:text-amber-400'>
                Tipo de campo no soportado: {config.tipo}
              </p>
            </div>
          )
      }
    }

    // ============================================
    // RENDERIZADO
    // ============================================

    return (
      <div>
        {/* Label (excepto checkbox que tiene label integrado) */}
        {config.tipo !== 'checkbox' && (
          <label className={CAMPO.etiqueta}>
            {config.label}
            {config.requerido && <span className={CAMPO.obligatorio}>*</span>}
          </label>
        )}

        {/* Campo */}
        {renderField()}

        {/* Error */}
        {error && (
          <p role='alert' className={CAMPO.error}>
            <AlertCircle className='mt-px h-4 w-4 flex-shrink-0' aria-hidden />
            {error}
          </p>
        )}

        {/* Ayuda visible bajo el campo (una sola vez, sin ícono repetido) */}
        {!error && config.ayuda && config.tipo !== 'checkbox' && (
          <p className={CAMPO.ayuda}>{config.ayuda}</p>
        )}
      </div>
    )
  }
)

CampoFormularioDinamico.displayName = 'CampoFormularioDinamico'

// ============================================
// UTILIDADES
// ============================================

/**
 * Formatea número a moneda colombiana
 */
function formatCurrency(value: number | null | undefined): string {
  if (!value) return ''
  return new Intl.NumberFormat('es-CO').format(value)
}

/**
 * Parsea string de moneda a número
 */
function parseCurrency(value: string): number | null {
  if (!value) return null
  const numero = value.replace(/[^\d]/g, '')
  return numero ? parseInt(numero, 10) : null
}
