'use client'

import { Undo2 } from 'lucide-react'

import { formatDateForDisplay } from '@/lib/utils/date.utils'
import { rutaComprobanteDevolucion } from '@/modules/abonos/utils/devolucion-excedente'
import { formatCOP } from '@/shared/components/list-page'
import {
  VisorArchivoModal,
  VisorArchivoPreview,
  tipoDeArchivo,
} from '@/shared/components/visor-archivo'

export interface ComprobanteDevolucion {
  /** Ruta del archivo en Storage */
  ruta: string
  titulo: string
  monto: number
  fecha?: string | null
  metodo?: string | null
}

/** Comprobante de una devolución en el visor de la app, sin salir de la ficha */
export function VisorComprobanteDevolucion({
  comprobante: c,
  onClose,
}: {
  comprobante: ComprobanteDevolucion
  onClose: () => void
}) {
  return (
    <VisorArchivoModal
      isOpen
      onClose={onClose}
      ariaLabel='Comprobante de la devolución'
      gradient='from-[#d42f2f] via-[#c62828] to-[#8e1620]'
      icono={<Undo2 className='h-5 w-5' />}
      titulo={formatCOP(c.monto)}
      subtitulo={
        // En celular pasa a dos líneas en vez de cortarse
        <span className='whitespace-normal'>
          {[c.titulo, c.fecha ? formatDateForDisplay(c.fecha) : null, c.metodo]
            .filter(Boolean)
            .join(' · ')}
        </span>
      }
    >
      <VisorArchivoPreview
        url={rutaComprobanteDevolucion(c.ruta)}
        tipo={tipoDeArchivo(null, c.ruta)}
        titulo='Comprobante de la devolución'
        // Sin panel de datos: ocupa todo el alto también en celular
        className='flex-1'
      />
    </VisorArchivoModal>
  )
}
