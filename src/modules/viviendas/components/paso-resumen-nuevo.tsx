/**
 * PasoResumenNuevo — Paso 5: todo lo ingresado, por secciones, con un botón
 * para volver a editar cada una, y el desglose del valor.
 */

'use client'

import { Compass, DollarSign, MapPin, Scale } from 'lucide-react'

import {
  ListaResumen,
  SeccionResumen,
} from '@/shared/components/accordion-wizard'

import type { ViviendaSchemaType } from '../schemas/vivienda.schemas'
import type { ResumenFinanciero } from '../types'

import { ResumenValores } from './formulario/ResumenValores'

export function PasoResumenNuevo({
  formData,
  proyectoNombre,
  manzanaNombre,
  resumenFinanciero,
  onEditar,
}: {
  formData: Partial<ViviendaSchemaType>
  proyectoNombre: string | null
  manzanaNombre: string | null
  resumenFinanciero: ResumenFinanciero
  onEditar: (paso: number) => void
}) {
  const m2 = (v: unknown) => (v ? `${v} m²` : '')

  return (
    <ListaResumen>
      <SeccionResumen
        titulo='Ubicación'
        icon={MapPin}
        onEditar={() => onEditar(1)}
        datos={[
          { etiqueta: 'Proyecto', valor: proyectoNombre ?? '' },
          {
            etiqueta: 'Manzana',
            valor: manzanaNombre ? `Mz. ${manzanaNombre}` : '',
          },
          {
            etiqueta: 'Casa',
            valor: formData.numero ? `#${formData.numero}` : '',
          },
        ]}
      />
      <SeccionResumen
        titulo='Linderos'
        icon={Compass}
        onEditar={() => onEditar(2)}
        datos={[
          {
            etiqueta: 'Norte',
            valor: formData.lindero_norte ?? '',
          },
          { etiqueta: 'Sur', valor: formData.lindero_sur ?? '' },
          {
            etiqueta: 'Oriente',
            valor: formData.lindero_oriente ?? '',
          },
          {
            etiqueta: 'Occidente',
            valor: formData.lindero_occidente ?? '',
          },
        ]}
      />
      <SeccionResumen
        titulo='Información legal'
        icon={Scale}
        onEditar={() => onEditar(3)}
        datos={[
          {
            etiqueta: 'Matrícula',
            valor: formData.matricula_inmobiliaria ?? '',
          },
          { etiqueta: 'Nomenclatura', valor: formData.nomenclatura ?? '' },
          { etiqueta: 'Tipo de lote', valor: formData.tipo_vivienda ?? '' },
          { etiqueta: 'Área del lote', valor: m2(formData.area_lote) },
          { etiqueta: 'Área construida', valor: m2(formData.area_construida) },
        ]}
      />
      <SeccionResumen
        titulo='Valor de la vivienda'
        icon={DollarSign}
        insignia={formData.es_esquinera ? 'Esquinera' : undefined}
        onEditar={() => onEditar(4)}
      >
        <ResumenValores resumen={resumenFinanciero} />
      </SeccionResumen>
    </ListaResumen>
  )
}
