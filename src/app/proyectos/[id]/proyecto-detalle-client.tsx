'use client'

/**
 * Detalle de proyecto: encabezado con el inventario de viviendas, pestañas
 * (la activa queda en la URL) y confirmación para eliminar.
 */

import { useState } from 'react'

import { Building2, FileText, Info, MapPin, Pencil, Trash2 } from 'lucide-react'

import { useRouter } from 'next/navigation'

import { construirURLProyecto } from '@/lib/utils/slug.utils'
import { toTitleCase } from '@/lib/utils/string.utils'
import { InsigniaProyecto } from '@/modules/proyectos/components/InsigniaProyecto'
import { InventarioProyecto } from '@/modules/proyectos/components/InventarioProyecto'
import { useProyectoQuery, useProyectosQuery } from '@/modules/proyectos/hooks'
import { usePermisosQuery } from '@/modules/usuarios/hooks'
import {
  ChipDato,
  DetalleAviso,
  DetalleCargando,
  DetalleTabs,
  EncabezadoDetalle,
  PaginaDetalle,
  PlacaDetalle,
  type TabDetalle,
} from '@/shared/components/detalle'
import { BotonIcono, BotonSecundario } from '@/shared/components/list-page'
import { ConfirmacionModal } from '@/shared/components/modals/ConfirmacionModal'
import { usePestanaUrl } from '@/shared/hooks/usePestanaUrl'

import { DocumentosTab, GeneralTab } from './tabs'

const PESTANAS = ['info', 'documentos'] as const
type TabProyecto = (typeof PESTANAS)[number]

const TABS: TabDetalle<TabProyecto>[] = [
  { id: 'info', label: 'Información', icon: Info },
  { id: 'documentos', label: 'Documentos', icon: FileText },
]

export default function ProyectoDetalleClient({
  proyectoId,
}: {
  proyectoId: string
}) {
  const router = useRouter()
  const { puede, esAdmin } = usePermisosQuery()
  const canEdit = esAdmin || puede('proyectos', 'editar')
  const canDelete = esAdmin || puede('proyectos', 'eliminar')

  const { proyecto, cargando, error } = useProyectoQuery(proyectoId)
  const { eliminarProyecto } = useProyectosQuery()

  const [activa, setActiva] = usePestanaUrl(PESTANAS, 'info')
  const [confirmando, setConfirmando] = useState(false)
  const [eliminando, setEliminando] = useState(false)

  if (error) {
    return (
      <DetalleAviso
        titulo='No pudimos cargar el proyecto'
        mensaje={error.message || 'Ocurrió un error inesperado.'}
        volver={{ label: 'Volver a proyectos', href: '/proyectos' }}
      />
    )
  }
  if (cargando || !proyecto)
    return <DetalleCargando label='Cargando proyecto' />

  const eliminar = async () => {
    setEliminando(true)
    try {
      await eliminarProyecto(proyectoId)
      setConfirmando(false)
      router.push('/proyectos')
    } catch {
      // El aviso de error lo muestra la mutación
      setConfirmando(false)
    } finally {
      setEliminando(false)
    }
  }

  const nombre = toTitleCase(proyecto.nombre)
  const nManzanas = proyecto.manzanas.length

  return (
    <PaginaDetalle>
      <EncabezadoDetalle
        migas={[{ label: 'Proyectos', href: '/proyectos' }]}
        avatar={
          <PlacaDetalle tipo='negra'>
            <Building2 className='h-8 w-8' strokeWidth={1.75} />
          </PlacaDetalle>
        }
        titulo={nombre}
        insignia={<InsigniaProyecto proyecto={proyecto} enMarca />}
        datos={
          <>
            {proyecto.ubicacion ? (
              <ChipDato icon={MapPin}>
                {toTitleCase(proyecto.ubicacion)}
              </ChipDato>
            ) : null}
            <ChipDato>
              {nManzanas} {nManzanas === 1 ? 'manzana' : 'manzanas'}
            </ChipDato>
          </>
        }
        acciones={
          canEdit || canDelete ? (
            <>
              {canEdit ? (
                <BotonSecundario
                  enMarca
                  icon={Pencil}
                  onClick={() =>
                    router.push(
                      `${construirURLProyecto({
                        id: proyecto.id,
                        nombre: proyecto.nombre,
                      })}/editar`
                    )
                  }
                >
                  Editar
                </BotonSecundario>
              ) : null}
              {canDelete ? (
                <BotonIcono
                  enMarca
                  icon={Trash2}
                  label='Eliminar proyecto'
                  onClick={() => setConfirmando(true)}
                />
              ) : null}
            </>
          ) : undefined
        }
      >
        <InventarioProyecto proyecto={proyecto} detallado />
      </EncabezadoDetalle>

      <DetalleTabs
        tabs={TABS}
        activa={activa}
        onCambiar={setActiva}
        etiqueta='Secciones del proyecto'
      />

      <div role='tabpanel' id={`panel-${activa}`}>
        {activa === 'info' ? (
          <GeneralTab proyecto={proyecto} />
        ) : (
          <DocumentosTab proyecto={proyecto} />
        )}
      </div>

      <ConfirmacionModal
        isOpen={confirmando}
        onClose={() => setConfirmando(false)}
        onConfirm={eliminar}
        variant='danger'
        title='Eliminar proyecto'
        message={`Se eliminará "${nombre}" con toda su información asociada (manzanas, documentos, etc.). Esta acción no se puede deshacer.`}
        confirmText='Eliminar proyecto'
        isLoading={eliminando}
        loadingText='Eliminando…'
      />
    </PaginaDetalle>
  )
}
