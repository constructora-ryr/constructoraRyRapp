/**
 * Datos legales y físicos: matrícula (copiable), nomenclatura, áreas, tipo
 * de lote y fechas relevantes.
 */

'use client'

import {
  CalendarDays,
  House,
  KeyRound,
  LandPlot,
  MapPinned,
  ScrollText,
  Shapes,
  Stamp,
} from 'lucide-react'

import { formatDateCompact } from '@/lib/utils/date.utils'
import type { Vivienda } from '@/modules/viviendas/types'
import {
  estadoEscritura,
  type EstadoEscritura,
} from '@/modules/viviendas/utils/escritura'
import {
  BotonCopiar,
  FilaDato,
  ListaDatos,
  TarjetaDetalle,
} from '@/shared/components/detalle'

const TEXTO_ESCRITURA: Record<EstadoEscritura, string> = {
  firmada: 'Firmada',
  por_confirmar: 'Por confirmar',
  pendiente: 'Pendiente de firma',
}

const m2 = (v?: number | null) => (v ? `${Number(v)} m²` : '')

export function TarjetaDatosLegales({ vivienda }: { vivienda: Vivienda }) {
  const matricula = vivienda.matricula_inmobiliaria
  const escritura = estadoEscritura(vivienda)
  return (
    <TarjetaDetalle icon={ScrollText} titulo='Datos legales'>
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
        {vivienda.estado !== 'Disponible' ? (
          <FilaDato icon={Stamp} tono='ambar' label='Escritura'>
            {TEXTO_ESCRITURA[escritura]}
            {escritura === 'firmada'
              ? vivienda.fecha_entrega
                ? ` el ${formatDateCompact(vivienda.fecha_entrega)}`
                : ', fecha sin registrar'
              : null}
          </FilaDato>
        ) : null}
        {vivienda.estado !== 'Disponible' ? (
          <FilaDato icon={KeyRound} tono='verde' label='Entrega al cliente'>
            {vivienda.fecha_acta_entrega
              ? formatDateCompact(vivienda.fecha_acta_entrega)
              : 'Sin registrar'}
          </FilaDato>
        ) : null}
      </ListaDatos>
    </TarjetaDetalle>
  )
}
