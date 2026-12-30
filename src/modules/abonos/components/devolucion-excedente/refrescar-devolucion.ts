import type { QueryClient } from '@tanstack/react-query'

import { negociacionDetalleKeys } from '../../hooks/useNegociacionDetalle'
import { negociacionesAbonosKeys } from '../../hooks/useNegociacionesAbonos'

/** Pantallas que muestran la devolución, su comprobante o su evento */
export const refrescarDevolucion = (queryClient: QueryClient) =>
  Promise.all(
    [
      ['negociaciones'],
      ['pagos-excedentes'],
      negociacionesAbonosKeys.all,
      negociacionDetalleKeys.all,
      ['documentos'],
      ['historial-cliente'],
      ['dashboard'],
    ].map(queryKey => queryClient.invalidateQueries({ queryKey }))
  )
