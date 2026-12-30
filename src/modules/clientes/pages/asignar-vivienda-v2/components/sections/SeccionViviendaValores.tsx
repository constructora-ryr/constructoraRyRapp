'use client'

/**
 * Paso 1 de Asignar vivienda: proyecto y casa; al elegirla, su desglose y el
 * total, el descuento opcional, el valor en escritura, la fecha de la
 * negociación (firma de la promesa de compraventa, si ya existe) y las notas.
 */

import { useEffect } from 'react'

import { AnimatePresence, motion } from 'framer-motion'
import { AlertCircle, Building2, HousePlus, RotateCcw } from 'lucide-react'
import type {
  FieldErrors,
  UseFormRegister,
  UseFormSetValue,
  UseFormWatch,
} from 'react-hook-form'

import { cn } from '@/lib/utils'
import { getTodayDateString } from '@/lib/utils/date.utils'
import { formatCurrency } from '@/lib/utils/format.utils'
import { ViviendaCombobox } from '@/modules/clientes/components/asignar-vivienda/components'
import type { AsignarViviendaFormData } from '@/modules/clientes/components/asignar-vivienda/schemas'
import type { ViviendaDetalle } from '@/modules/clientes/components/asignar-vivienda/types'
import { AVISO } from '@/shared/components/accordion-wizard'
import { FormSelect } from '@/shared/components/ui/form-select'

import { styles as s } from '../../styles'

import { BloqueDescuento } from './vivienda/BloqueDescuento'
import { TarjetaVivienda } from './vivienda/TarjetaVivienda'

interface SeccionViviendaValoresProps {
  register: UseFormRegister<AsignarViviendaFormData>
  errors: FieldErrors<AsignarViviendaFormData>
  setValue: UseFormSetValue<AsignarViviendaFormData>
  watch: UseFormWatch<AsignarViviendaFormData>
  proyectos: Array<{ id: string; nombre: string }>
  viviendas: ViviendaDetalle[]
  proyectoSeleccionado: string
  viviendaId: string
  viviendaSeleccionada: ViviendaDetalle | null
  cargandoProyectos: boolean
  cargandoViviendas: boolean
  setProyectoSeleccionado: (id: string) => void
  setViviendaId: (id: string) => void
  valorBase: number
  gastosNotariales: number
  recargoEsquinera: number
  descuentoAplicado: number
  valorTotal: number
  onClearErrorApi?: () => void
}

const pesos = (v: string) => parseInt(v.replace(/\D/g, '') || '0', 10)

export function SeccionViviendaValores({
  register,
  errors,
  setValue,
  watch,
  proyectos,
  viviendas,
  proyectoSeleccionado,
  viviendaId,
  viviendaSeleccionada,
  cargandoProyectos,
  cargandoViviendas,
  setProyectoSeleccionado,
  setViviendaId,
  valorBase,
  gastosNotariales,
  recargoEsquinera,
  descuentoAplicado,
  valorTotal,
  onClearErrorApi,
}: SeccionViviendaValoresProps) {
  const totalSinDescuento = valorBase + gastosNotariales + recargoEsquinera
  const escritura = Number(watch('valor_escritura_publica')) || 0
  const proyecto =
    proyectos.find(p => p.id === proyectoSeleccionado)?.nombre ?? ''

  const elegirProyecto = (id: string) => {
    setProyectoSeleccionado(id)
    setValue('proyecto_id', id)
    setViviendaId('')
    setValue('vivienda_id', '')
    onClearErrorApi?.()
  }

  // Con un solo proyecto disponible no hay nada que elegir
  useEffect(() => {
    if (!proyectoSeleccionado && proyectos.length === 1)
      elegirProyecto(proyectos[0].id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [proyectos, proyectoSeleccionado])

  return (
    <div className='space-y-4'>
      <div className={s.field.grid2}>
        <div>
          <label className={s.field.label}>Proyecto</label>
          <FormSelect
            className={s.field.select}
            value={proyectoSeleccionado}
            onChange={e => elegirProyecto(e.target.value)}
            disabled={cargandoProyectos || proyectos.length === 0}
          >
            <option value=''>
              {cargandoProyectos
                ? 'Cargando proyectos…'
                : proyectos.length === 0
                  ? 'Sin proyectos con casas disponibles'
                  : 'Elige el proyecto'}
            </option>
            {proyectos.map(p => (
              <option key={p.id} value={p.id}>
                {p.nombre}
              </option>
            ))}
          </FormSelect>
          {errors.proyecto_id ? (
            <p className={s.field.error}>
              <AlertCircle
                className='mt-px h-4 w-4 flex-shrink-0'
                aria-hidden
              />
              {String(errors.proyecto_id.message)}
            </p>
          ) : null}
        </div>

        <div>
          <label className={s.field.label}>
            Casa{' '}
            {proyectoSeleccionado && !cargandoViviendas ? (
              <span className={s.field.opcional}>
                · {viviendas.length} disponibles
              </span>
            ) : null}
          </label>
          <ViviendaCombobox
            viviendas={viviendas}
            value={viviendaId}
            onChange={id => {
              setViviendaId(id)
              setValue('vivienda_id', id)
              if (!id) {
                setValue('aplicar_descuento', false)
                setValue('descuento_aplicado', 0)
                setValue('tipo_descuento', '')
                setValue('motivo_descuento', '')
              }
              onClearErrorApi?.()
            }}
            disabled={!proyectoSeleccionado || cargandoViviendas}
            placeholder='Ej: A3, B12…'
            error={!!errors.vivienda_id}
          />
          {errors.vivienda_id ? (
            <p className={s.field.error}>
              <AlertCircle
                className='mt-px h-4 w-4 flex-shrink-0'
                aria-hidden
              />
              {String(errors.vivienda_id.message)}
            </p>
          ) : null}
        </div>
      </div>

      {!cargandoProyectos && proyectos.length === 0 ? (
        <div className={AVISO.ambar}>
          <Building2 className='mt-px h-4 w-4 shrink-0' aria-hidden />
          <p>
            <strong>No hay casas disponibles.</strong> Ningún proyecto tiene
            viviendas en estado Disponible; revisa el inventario de viviendas.
          </p>
        </div>
      ) : null}

      {viviendaSeleccionada ? (
        <TarjetaVivienda
          vivienda={viviendaSeleccionada}
          proyecto={proyecto}
          valorBase={valorBase}
          gastosNotariales={gastosNotariales}
          recargoEsquinera={recargoEsquinera}
          descuento={descuentoAplicado}
          valorTotal={valorTotal}
        />
      ) : (
        <p className={AVISO.gris}>
          <HousePlus className='mt-px h-4 w-4 flex-shrink-0' aria-hidden />
          Elige una casa para ver su valor, los gastos notariales y el total que
          debe cubrir el cliente.
        </p>
      )}

      <AnimatePresence>
        {viviendaSeleccionada ? (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className='space-y-4'
          >
            <BloqueDescuento
              watch={watch}
              setValue={setValue}
              errors={errors}
              totalSinDescuento={totalSinDescuento}
              valorTotal={valorTotal}
              onCambio={onClearErrorApi}
            />

            <div>
              <label className={s.field.label}>
                Valor en escritura pública
              </label>
              <div className='relative'>
                <span className={s.field.prefix}>$</span>
                <input
                  type='text'
                  inputMode='numeric'
                  className={s.field.inputMonto}
                  value={escritura > 0 ? escritura.toLocaleString('es-CO') : ''}
                  onChange={e =>
                    setValue('valor_escritura_publica', pesos(e.target.value), {
                      shouldValidate: true,
                    })
                  }
                />
              </div>
              <div className='flex flex-wrap items-center justify-between gap-x-2'>
                <p className={s.field.hint}>
                  El que figurará en la escritura (trámite notarial y banco). No
                  cambia lo que paga el cliente.
                </p>
                {escritura !== totalSinDescuento ? (
                  <button
                    type='button'
                    onClick={() =>
                      setValue('valor_escritura_publica', totalSinDescuento, {
                        shouldValidate: true,
                      })
                    }
                    className={cn(s.enlace, '-ml-2.5')}
                  >
                    <RotateCcw className='h-4 w-4' aria-hidden />
                    Usar el total de la casa (
                    {formatCurrency(totalSinDescuento)})
                  </button>
                ) : null}
              </div>
              {errors.valor_escritura_publica ? (
                <p className={s.field.error}>
                  <AlertCircle
                    className='mt-px h-4 w-4 flex-shrink-0'
                    aria-hidden
                  />
                  {String(errors.valor_escritura_publica.message)}
                </p>
              ) : null}
            </div>

            <div>
              <label className={s.field.label}>
                Firma de la promesa de compraventa{' '}
                <span className={s.field.opcional}>(opcional)</span>
              </label>
              <input
                type='date'
                className={s.field.input}
                max={getTodayDateString()}
                {...register('fecha_negociacion')}
              />
              {errors.fecha_negociacion ? (
                <p className={s.field.error}>
                  <AlertCircle
                    className='mt-px h-4 w-4 flex-shrink-0'
                    aria-hidden
                  />
                  {String(errors.fecha_negociacion.message)}
                </p>
              ) : null}
              <p className={s.field.hint}>
                Si el cliente ya firmó la promesa de compraventa, pon la fecha
                de la firma. Si aún no la firma, déjala vacía y se usará la
                fecha de hoy.
              </p>
            </div>

            <div>
              <label className={s.field.label}>
                Notas <span className={s.field.opcional}>(opcional)</span>
              </label>
              <textarea
                rows={2}
                className={s.field.textarea}
                placeholder='Acuerdos especiales con el cliente, condiciones de entrega…'
                {...register('notas')}
              />
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
