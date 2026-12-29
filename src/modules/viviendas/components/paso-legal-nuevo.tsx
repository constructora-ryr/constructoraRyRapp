/**
 * PasoLegalNuevo — Paso 3: matrícula (verificada mientras se escribe),
 * nomenclatura, áreas en m² y tipo de lote. Se usa en crear y en editar.
 */

'use client'

import { FileText, MapPin, Maximize, Square, Spline } from 'lucide-react'
import type {
  FieldErrors,
  UseFormRegister,
  UseFormWatch,
} from 'react-hook-form'

import { cn } from '@/lib/utils'
import { AVISO, CAMPO, OPCION } from '@/shared/components/accordion-wizard'

import { useCampoDecimal } from '../hooks/useCampoDecimal'
import { useVerificacionMatricula } from '../hooks/useVerificacionMatricula'
import type { ViviendaSchemaType } from '../schemas/vivienda.schemas'

import { EstadoMatricula } from './formulario/EstadoMatricula'
import { ErrorCampo, EtiquetaCampo } from './formulario/piezas'

const TIPOS_LOTE = [
  {
    valor: 'Regular',
    icon: Square,
    descripcion: 'Lote rectangular',
  },
  {
    valor: 'Irregular',
    icon: Spline,
    descripcion: 'Lote con forma atípica',
  },
] as const

interface PasoLegalProps {
  register: UseFormRegister<ViviendaSchemaType>
  errors: FieldErrors<ViviendaSchemaType>
  watch: UseFormWatch<ViviendaSchemaType>
  /** En edición, para no contar la propia vivienda como duplicada */
  viviendaId?: string
}

export function PasoLegalNuevo({
  register,
  errors,
  watch,
  viviendaId,
}: PasoLegalProps) {
  const decimal = useCampoDecimal()
  const matricula = useVerificacionMatricula(
    watch('matricula_inmobiliaria'),
    viviendaId
  )
  const tipo = watch('tipo_vivienda')

  const campoArea = (
    campo: 'area_lote' | 'area_construida',
    etiqueta: string,
    ejemplo: string
  ) => (
    <div>
      <EtiquetaCampo htmlFor={campo}>{etiqueta}</EtiquetaCampo>
      <div className='relative'>
        <Maximize className={CAMPO.icono} />
        <input
          {...register(campo)}
          id={campo}
          type='text'
          inputMode='decimal'
          placeholder={ejemplo}
          onKeyDown={decimal.onKeyDown}
          onInput={decimal.onInput}
          className={cn(
            CAMPO.control,
            CAMPO.conIcono,
            'pr-10',
            errors[campo] && CAMPO.controlError
          )}
        />
        <span className='pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-600 dark:text-slate-400'>
          m²
        </span>
      </div>
      <ErrorCampo mensaje={errors[campo]?.message} />
    </div>
  )

  return (
    <div className='space-y-4'>
      <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
        <div>
          <EtiquetaCampo
            htmlFor='matricula_inmobiliaria'
            extra={<EstadoMatricula estado={matricula} />}
          >
            Matrícula inmobiliaria
          </EtiquetaCampo>
          <div className='relative'>
            <FileText className={CAMPO.icono} />
            <input
              {...register('matricula_inmobiliaria')}
              id='matricula_inmobiliaria'
              type='text'
              inputMode='numeric'
              autoComplete='off'
              placeholder='Ej: 373-123456'
              className={cn(
                CAMPO.control,
                CAMPO.conIcono,
                (errors.matricula_inmobiliaria ||
                  matricula.estado === 'duplicada') &&
                  CAMPO.controlError
              )}
            />
          </div>
          <ErrorCampo mensaje={errors.matricula_inmobiliaria?.message} />
        </div>

        <div>
          <EtiquetaCampo htmlFor='nomenclatura'>Nomenclatura</EtiquetaCampo>
          <div className='relative'>
            <MapPin className={CAMPO.icono} />
            <input
              {...register('nomenclatura')}
              id='nomenclatura'
              type='text'
              placeholder='Ej: Calle 12 # 3-45'
              className={cn(
                CAMPO.control,
                CAMPO.conIcono,
                errors.nomenclatura && CAMPO.controlError
              )}
            />
          </div>
          <ErrorCampo mensaje={errors.nomenclatura?.message} />
        </div>

        {campoArea('area_lote', 'Área del lote', '66.125')}
        {campoArea('area_construida', 'Área construida', '41.5')}
      </div>

      {decimal.aviso ? <p className={AVISO.ambar}>{decimal.aviso}</p> : null}

      <div>
        <EtiquetaCampo>Tipo de lote</EtiquetaCampo>
        <div
          role='radiogroup'
          aria-label='Tipo de lote'
          className='grid grid-cols-1 gap-2 min-[400px]:grid-cols-2'
        >
          {TIPOS_LOTE.map(({ valor, icon: Icon, descripcion }) => {
            const activo = tipo === valor
            return (
              <label
                key={valor}
                className={cn(
                  'flex cursor-pointer items-center gap-3 rounded-lg p-3 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#c62828]',
                  OPCION.base,
                  activo ? OPCION.tarjetaElegida : OPCION.libre
                )}
              >
                <input
                  {...register('tipo_vivienda')}
                  type='radio'
                  value={valor}
                  className='sr-only'
                />
                <span className={activo ? OPCION.iconoElegido : OPCION.icono}>
                  <Icon className='h-4 w-4' />
                </span>
                <span className='min-w-0'>
                  <span className='block text-sm font-semibold text-slate-900 dark:text-white'>
                    {valor}
                  </span>
                  <span className='block text-[13px] leading-snug text-slate-600 dark:text-slate-400'>
                    {descripcion}
                  </span>
                </span>
              </label>
            )
          })}
        </div>
        <ErrorCampo mensaje={errors.tipo_vivienda?.message} />
      </div>
    </div>
  )
}
