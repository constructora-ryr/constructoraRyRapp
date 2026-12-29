'use client'

/**
 * Detalle de un evento del historial: la carcasa común (ModalDetalle) con
 * el renderer de su tipo como contenido,
 * anterior/siguiente y un acceso a la pestaña donde vive ese dato.
 */

import { ArrowRight, Clock } from 'lucide-react'

import type { EventoHistorialHumanizado } from '@/modules/clientes/types/historial.types'
import { BotonSecundario } from '@/shared/components/list-page'
import { ModalDetalle } from '@/shared/components/modals/ModalDetalle'
import type { VisorNavegacion } from '@/shared/components/visor-archivo'

import { getEventoRenderer } from '../renderers'
import { MODULO_EVENTO, resumenCorto } from '../timeline/tono-evento'
import { UsuarioEvento } from '../timeline/UsuarioEvento'

export type TabCliente = 'general' | 'intereses' | 'negociacion' | 'documentos'

/** Pestaña del cliente donde está hoy el dato de cada módulo */
const DESTINO: Record<string, { tab: TabCliente; label: string }> = {
  clientes: { tab: 'general', label: 'Ver en Información general' },
  intereses: { tab: 'intereses', label: 'Ver en Intereses' },
  negociaciones: { tab: 'negociacion', label: 'Ver en Negociación' },
  abonos_historial: { tab: 'negociacion', label: 'Ver en Negociación' },
  renuncias: { tab: 'negociacion', label: 'Ver en Negociación' },
  documentos_cliente: { tab: 'documentos', label: 'Ver en Documentos' },
}

export function EventoDetalleModal({
  evento,
  onClose,
  navegacion,
  onIrATab,
}: {
  evento: EventoHistorialHumanizado
  onClose: () => void
  navegacion?: VisorNavegacion
  /** Cambia de pestaña en el detalle del cliente */
  onIrATab?: (tab: TabCliente) => void
}) {
  const Renderer = getEventoRenderer(evento.tipo)
  const destino = DESTINO[evento.tabla]
  const fecha = new Date(evento.fecha).toLocaleString('es-CO', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

  return (
    <ModalDetalle
      onClose={onClose}
      navegacion={navegacion}
      gradient={
        evento.metadata?.esImportante === true
          ? 'from-amber-500 to-orange-600'
          : undefined
      }
      icon={evento.icono}
      titulo={evento.titulo}
      subtitulo={
        evento.metadata?.esNota === true
          ? 'Nota manual'
          : [MODULO_EVENTO[evento.tabla], resumenCorto(evento.descripcion)]
              .filter(Boolean)
              .join(' · ')
      }
      franja={
        <>
          <UsuarioEvento usuario={evento.usuario} />
          <span className='inline-flex items-center gap-1.5 text-sm text-slate-600 first-letter:uppercase dark:text-slate-300'>
            <Clock className='h-3.5 w-3.5 text-slate-400' />
            {fecha}
          </span>
        </>
      }
      pie={
        destino && onIrATab ? (
          <BotonSecundario
            icon={ArrowRight}
            onClick={() => {
              onIrATab(destino.tab)
              onClose()
            }}
          >
            {destino.label}
          </BotonSecundario>
        ) : undefined
      }
    >
      {/* key: al navegar se monta de nuevo (vista previa, estado interno) */}
      <Renderer key={evento.id} evento={evento} />
    </ModalDetalle>
  )
}
