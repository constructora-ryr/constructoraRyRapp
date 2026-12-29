/**
 * PasoFinancieroNuevo — Paso 4: valor base, esquinera con su recargo y el
 * total calculado. Se usa en crear y en editar (con `bloqueado` cuando la
 * vivienda ya fue entregada).
 */

'use client'

import { useEffect } from 'react'

import { Lock } from 'lucide-react'
import type {
  FieldErrors,
  UseFormRegister,
  UseFormSetValue,
  UseFormWatch,
} from 'react-hook-form'

import { cn } from '@/lib/utils'
import { AVISO, CAMPO, OPCION } from '@/shared/components/accordion-wizard'

import type { ViviendaSchemaType } from '../schemas/vivienda.schemas'
import type {
  ConfiguracionRecargo,
  ResumenFinanciero,
  ViviendaEstado,
} from '../types'
import { formatCurrencyInput, parseCurrency } from '../utils'

import { ErrorCampo, EtiquetaCampo } from './formulario/piezas'
import { ResumenValores } from './formulario/ResumenValores'
import { SelectorRecargo } from './formulario/SelectorRecargo'

interface PasoFinancieroProps {
  register: UseFormRegister<ViviendaSchemaType>
  errors: FieldErrors<ViviendaSchemaType>
  watch: UseFormWatch<ViviendaSchemaType>
  setValue: UseFormSetValue<ViviendaSchemaType>
  resumenFinanciero: ResumenFinanciero
  configuracionRecargos: ConfiguracionRecargo[]
  errorConfiguracion?: boolean
  bloqueado?: boolean
  estadoVivienda?: ViviendaEstado | string
}

export function PasoFinancieroNuevo({
  register,
  errors,
  watch,
  setValue,
  resumenFinanciero,
  configuracionRecargos,
  errorConfiguracion,
  bloqueado = false,
  estadoVivienda,
}: PasoFinancieroProps) {
  const valorBase = Number(watch('valor_base')) || 0
  const esEsquinera = !!watch('es_esquinera')
  const recargo = Number(watch('recargo_esquinera')) || 0

  // Si deja de ser esquinera, el recargo no puede quedar guardado
  // (valor_total en la BD lo suma aunque es_esquinera sea false)
  useEffect(() => {
    if (!esEsquinera && recargo !== 0)
      setValue('recargo_esquinera', 0, { shouldDirty: true })
  }, [esEsquinera, recargo, setValue])

  const recargosEsquinera = configuracionRecargos.filter(
    r => r.tipo.toLowerCase().includes('esquinera') && r.activo
  )

  return (
    <div className='space-y-4'>
      {bloqueado ? (
        <div className={AVISO.ambar}>
          <Lock className='mt-px h-4 w-4 flex-shrink-0' aria-hidden />
          <p>
            <strong>Valores bloqueados.</strong> La vivienda está en estado{' '}
            <strong>{estadoVivienda}</strong> y sus valores ya no se pueden
            cambiar.
          </p>
        </div>
      ) : null}

      <div>
        <EtiquetaCampo htmlFor='valor_base'>Valor base</EtiquetaCampo>
        <div className='relative'>
          <input
            id='valor_base'
            type='text'
            inputMode='numeric'
            autoComplete='off'
            value={formatCurrencyInput(String(valorBase || ''))}
            onChange={e =>
              setValue('valor_base', parseCurrency(e.target.value), {
                shouldValidate: true,
                shouldDirty: true,
              })
            }
            placeholder='$ 120.000.000'
            disabled={bloqueado}
            className={cn(
              CAMPO.control,
              'font-semibold tabular-nums placeholder:font-normal',
              errors.valor_base && CAMPO.controlError
            )}
          />
        </div>
        <ErrorCampo mensaje={errors.valor_base?.message} />
      </div>

      <label
        className={cn(
          'flex cursor-pointer items-center justify-between gap-3 rounded-lg p-3 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#c62828]',
          OPCION.base,
          esEsquinera ? OPCION.tarjetaElegida : OPCION.libre,
          bloqueado && 'cursor-not-allowed opacity-60'
        )}
      >
        <span>
          <span className='block text-sm font-semibold text-slate-900 dark:text-white'>
            Vivienda esquinera
          </span>
          <span className='block text-[13px] leading-snug text-slate-600 dark:text-slate-400'>
            Las esquineras llevan un recargo adicional
          </span>
        </span>
        <input
          {...register('es_esquinera')}
          type='checkbox'
          disabled={bloqueado}
          className='peer sr-only'
        />
        <span className='relative h-6 w-11 flex-shrink-0 rounded-full bg-slate-300 transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:bg-zinc-900 peer-checked:after:translate-x-5 dark:bg-slate-600 dark:peer-checked:bg-white dark:peer-checked:after:bg-zinc-900' />
      </label>

      {esEsquinera ? (
        <div>
          <EtiquetaCampo>Recargo por esquinera</EtiquetaCampo>
          <SelectorRecargo
            recargos={recargosEsquinera}
            valor={recargo}
            bloqueado={bloqueado}
            error={!!errors.recargo_esquinera}
            onSeleccionar={v =>
              setValue('recargo_esquinera', v, {
                shouldValidate: true,
                shouldDirty: true,
              })
            }
          />
          <ErrorCampo mensaje={errors.recargo_esquinera?.message} />
        </div>
      ) : null}

      <ResumenValores
        resumen={resumenFinanciero}
        errorConfiguracion={errorConfiguracion}
      />
    </div>
  )
}
