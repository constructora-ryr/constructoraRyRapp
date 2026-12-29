'use client'

import { Home } from 'lucide-react'

import { VacioDetalle } from '@/shared/components/detalle'

interface SinNegociacionProps {
  canAsignarVivienda?: boolean
}

export function SinNegociacion({
  canAsignarVivienda = false,
}: SinNegociacionProps) {
  return (
    <VacioDetalle icon={Home} titulo='Este cliente no tiene vivienda asignada'>
      {canAsignarVivienda ? (
        <>
          Usa el botón <strong>Asignar vivienda</strong> del encabezado para
          iniciar la negociación. Aquí verás el estado de cuenta, las fuentes de
          pago y los abonos.
        </>
      ) : (
        'Cuando un usuario autorizado le asigne una, aquí verás el estado de cuenta, las fuentes de pago y los abonos.'
      )}
    </VacioDetalle>
  )
}
