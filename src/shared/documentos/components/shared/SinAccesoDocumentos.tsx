import { Lock } from 'lucide-react'

import { VacioDetalle } from '@/shared/components/detalle/TarjetaDetalle'

/** Estado del tab Documentos cuando el rol no tiene permiso de ver */
export function SinAccesoDocumentos({ entidad }: { entidad: string }) {
  return (
    <VacioDetalle icon={Lock} titulo='Sin acceso a documentos'>
      No tienes permiso para ver los documentos de {entidad}.
    </VacioDetalle>
  )
}
