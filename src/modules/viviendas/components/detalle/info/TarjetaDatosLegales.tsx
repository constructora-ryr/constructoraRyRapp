/**
 * Datos legales y físicos: matrícula (copiable), nomenclatura, áreas, tipo
 * de lote y fechas relevantes.
 */

'use client'

import {
  CalendarDays,
  House,
  LandPlot,
  MapPinned,
  ScrollText,
  Shapes,
  Stamp,
} from 'lucide-react'

import { formatDateCompact } from '@/lib/utils/date.utils'
import type { Vivienda } from '@/modules/viviendas/types'
import {
  BotonCopiar,
  FilaDato,
  ListaDatos,
  TarjetaDetalle,
} from '@/shared/components/detalle'

const m2 = (v?: number | null) => (v ? `${Number(v)} m²` : '')

export function TarjetaDatosLegales({ vivienda }: { vivienda: Vivienda }) {
  const matricula = vivienda.matricula_inmobiliaria
  return (
    <TarjetaDetalle icon={ScrollText} tono='azul' titulo='Datos legales'>
      <ListaDatos>
        <FilaDato
          icon={ScrollText}
          tono='azul'
          label='Matrícula'
          acciones={
            matricula ? (
              <BotonCopiar
                valor={matricula}
                label='Copiar matrícula'
                mensaje='Matrícula copiada'
              />
            ) : undefined
          }
        >
          {matricula}
        </FilaDato>
        <FilaDato icon={MapPinned} tono='marca' label='Nomenclatura'>
          {vivienda.nomenclatura}
        </FilaDato>
        <FilaDato icon={Shapes} tono='violeta' label='Tipo de lote'>
          {vivienda.tipo_vivienda}
        </FilaDato>
        <FilaDato icon={LandPlot} tono='verde' label='Área del lote'>
          {m2(vivienda.area_lote)}
        </FilaDato>
        <FilaDato icon={House} tono='naranja' label='Área construida'>
          {m2(vivienda.area_construida)}
        </FilaDato>
        {vivienda.fecha_creacion ? (
          <FilaDato icon={CalendarDays} tono='cian' label='Registrada'>
            {formatDateCompact(String(vivienda.fecha_creacion))}
          </FilaDato>
        ) : null}
        {vivienda.fecha_entrega ? (
          <FilaDato icon={Stamp} tono='ambar' label='Escriturada'>
            {formatDateCompact(vivienda.fecha_entrega)}
          </FilaDato>
        ) : null}
      </ListaDatos>
    </TarjetaDetalle>
  )
}
