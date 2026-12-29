/**
 * PasoResumen — último paso al crear: todo lo ingresado por secciones, con
 * "Editar" para volver a cada una antes de crear el cliente.
 */

'use client'

import { useQuery } from '@tanstack/react-query'
import { Heart, MapPin, NotebookPen, User } from 'lucide-react'

import { viviendasService } from '@/modules/viviendas/services/viviendas.service'
import {
  ListaResumen,
  SeccionResumen,
} from '@/shared/components/accordion-wizard'

import { edad } from '../../utils/fecha-nacimiento'
import {
  REGLAS_DOCUMENTO,
  type TipoDocumentoColombia,
} from '../../utils/validacion-documentos-colombia'

import type { ClienteAccordionFormValues } from './cliente-accordion-form.types'

export function PasoResumen({
  datos,
  onEditar,
}: {
  datos: Partial<ClienteAccordionFormValues>
  onEditar: (paso: number) => void
}) {
  const proyectoId = datos.proyecto_interes_id || ''
  const { data: proyectos = [] } = useQuery({
    queryKey: ['viviendas', 'proyectos'],
    queryFn: () => viviendasService.obtenerProyectos(),
    staleTime: 5 * 60 * 1000,
  })
  const { data: viviendas = [] } = useQuery({
    queryKey: ['viviendas', 'disponibles-proyecto', proyectoId],
    queryFn: () =>
      viviendasService.obtenerViviendasDisponiblesPorProyecto(proyectoId),
    enabled: !!proyectoId,
    staleTime: 60 * 1000,
  })
  const proyecto = proyectos.find(p => p.id === proyectoId)?.nombre
  const casa = viviendas.find(v => v.id === datos.vivienda_interes_id)
  const tipo =
    REGLAS_DOCUMENTO[datos.tipo_documento as TipoDocumentoColombia]?.label
  const anos = edad(datos.fecha_nacimiento ?? '')

  return (
    <ListaResumen>
      <SeccionResumen
        titulo='Datos personales'
        icon={User}
        onEditar={() => onEditar(1)}
        datos={[
          {
            etiqueta: 'Nombre',
            valor: `${datos.nombres ?? ''} ${datos.apellidos ?? ''}`.trim(),
          },
          {
            etiqueta: 'Documento',
            valor: `${tipo ?? ''} ${datos.numero_documento ?? ''}`.trim(),
          },
          {
            etiqueta: 'Nacimiento',
            valor: datos.fecha_nacimiento
              ? `${new Date(`${datos.fecha_nacimiento}T12:00:00`).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' })}${anos !== null ? ` (${anos} años)` : ''}`
              : undefined,
          },
          { etiqueta: 'Estado civil', valor: datos.estado_civil },
        ]}
      />
      <SeccionResumen
        titulo='Contacto y ubicación'
        icon={MapPin}
        onEditar={() => onEditar(2)}
        datos={[
          { etiqueta: 'Teléfono', valor: datos.telefono },
          { etiqueta: 'Correo', valor: datos.email },
          { etiqueta: 'Otro teléfono', valor: datos.telefono_alternativo },
          {
            etiqueta: 'Ciudad',
            valor: [datos.ciudad, datos.departamento]
              .filter(Boolean)
              .join(', '),
          },
          { etiqueta: 'Dirección', valor: datos.direccion },
        ]}
      />
      <SeccionResumen
        titulo='Interés'
        icon={Heart}
        onEditar={() => onEditar(3)}
        datos={[
          { etiqueta: 'Proyecto', valor: proyecto ?? 'Sin interés definido' },
          {
            etiqueta: 'Casa',
            valor: casa
              ? `Manzana ${casa.manzanas?.nombre ?? '?'} · Casa ${casa.numero}`
              : undefined,
          },
          { etiqueta: 'Qué busca', valor: datos.notas_interes },
        ]}
      />
      <SeccionResumen
        titulo='Notas'
        icon={NotebookPen}
        onEditar={() => onEditar(4)}
        datos={[{ etiqueta: 'Notas', valor: datos.notas }]}
      />
    </ListaResumen>
  )
}
