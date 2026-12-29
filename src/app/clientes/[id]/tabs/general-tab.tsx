'use client'

/**
 * Pestaña Información General — solo orquesta sus tarjetas:
 * - AvisoDocumentoIdentidad: estado de la cédula (compartido con Documentos)
 * - InfoPersonalCard / ContactoUbicacionCard
 * - NotasCard (si hay notas)
 * El estado de cuenta de la negociación va en el encabezado de la página.
 */

import { FolderOpen } from 'lucide-react'

import { AvisoDocumentoIdentidad } from '@/modules/clientes/documentos/components/AvisoDocumentoIdentidad'
import { useDocumentoIdentidad } from '@/modules/clientes/documentos/hooks/useDocumentoIdentidad'
import type { Cliente } from '@/modules/clientes/types'

import {
  ContactoUbicacionCard,
  InfoPersonalCard,
  NotasCard,
} from './general/components'

interface GeneralTabProps {
  cliente: Cliente
  /** Solo mostrar el banner de documentación si el usuario puede ver Y subir documentos */
  canMostrarBannerDocumentos?: boolean
  onIrADocumentos: () => void
}

export function GeneralTab({
  cliente,
  canMostrarBannerDocumentos = false,
  onIrADocumentos,
}: GeneralTabProps) {
  const { tieneCedula, cargando: cargandoValidacion } = useDocumentoIdentidad({
    clienteId: cliente.id,
  })

  const tieneNegociacion =
    (cliente.estadisticas?.negociaciones_activas ?? 0) > 0 ||
    (cliente.estadisticas?.negociaciones_completadas ?? 0) > 0 ||
    (cliente.negociaciones?.length ?? 0) > 0

  return (
    <div className='space-y-4 lg:space-y-5'>
      {canMostrarBannerDocumentos &&
        cliente.estado !== 'Renunció' &&
        (!cargandoValidacion ? (
          <AvisoDocumentoIdentidad
            tieneDocumento={tieneCedula}
            ventaEnCurso={tieneNegociacion}
            accion={
              onIrADocumentos
                ? {
                    texto: 'Ir a Documentos',
                    icon: FolderOpen,
                    onClick: onIrADocumentos,
                  }
                : undefined
            }
          />
        ) : null)}

      <div className='grid gap-4 lg:grid-cols-2 lg:gap-5'>
        <InfoPersonalCard cliente={cliente} />
        <ContactoUbicacionCard cliente={cliente} />
      </div>

      <NotasCard cliente={cliente} />
    </div>
  )
}
