'use client'

import { ArrowUpRight, CalendarX, FileX, Home, Landmark } from 'lucide-react'

import { formatDateForDisplay } from '@/lib/utils/date.utils'
import { usePermisosQuery } from '@/modules/usuarios/hooks/usePermisosQuery'
import {
  FilaDato,
  ListaDatos,
  TarjetaDetalle,
} from '@/shared/components/detalle'
import { BotonPrincipal } from '@/shared/components/list-page'

interface NegociacionCerradaRenunciaProps {
  fechaRenuncia?: string | null
}

export function NegociacionCerradaRenuncia({
  fechaRenuncia,
}: NegociacionCerradaRenunciaProps) {
  const { esAdmin, puede } = usePermisosQuery()
  const canVerRenuncias = esAdmin || puede('renuncias', 'ver')

  return (
    <TarjetaDetalle
      icon={FileX}
      titulo='Negociación cerrada por renuncia'
      descripcion='El motivo, la devolución y los datos históricos de esta negociación están en el módulo de Renuncias.'
      accion={
        canVerRenuncias ? (
          <BotonPrincipal
            variante='marca'
            icon={ArrowUpRight}
            href='/renuncias'
          >
            Ver en Renuncias
          </BotonPrincipal>
        ) : undefined
      }
    >
      <ListaDatos>
        <FilaDato icon={CalendarX} tono='marca' label='Fecha de renuncia'>
          {fechaRenuncia ? formatDateForDisplay(fechaRenuncia) : null}
        </FilaDato>
        <FilaDato icon={FileX} tono='gris' label='Negociación'>
          Cerrada definitivamente
        </FilaDato>
        <FilaDato icon={Home} tono='verde' label='Vivienda'>
          Liberada y disponible de nuevo
        </FilaDato>
        <FilaDato icon={Landmark} tono='azul' label='Fuentes de pago'>
          Inactivas
        </FilaDato>
      </ListaDatos>
    </TarjetaDetalle>
  )
}
