/**
 * Devoluciones de dinero al cliente:
 * - renuncia_devolucion_procesada: cierre de una renuncia (con vivienda y
 *   enlace al expediente).
 * - excedente_devolucion_procesada: devolución del excedente de las fuentes
 *   o de un pago de más; excedente_devolucion_anulada la deshace.
 */

import {
  ArrowDownToLine,
  Ban,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Home,
  Receipt,
  UserCheck,
} from 'lucide-react'

import { formatDateCompact } from '@/lib/utils/date.utils'
import type { EventoHistorialHumanizado } from '@/modules/clientes/types/historial.types'

import { formatearMoneda } from './formatearValor'
import {
  Aviso,
  Banner,
  Dato,
  Datos,
  EnlaceExpediente,
  fechaCorta,
  TextoLibre,
  textoVivienda,
} from './piezas'
import { VistaDocumentoCliente } from './piezas-archivo'

const texto = (v: unknown) => String(v ?? '').trim() || null

export function DevolucionRenderer({
  evento,
}: {
  evento: EventoHistorialHumanizado
}) {
  const meta = (evento.metadata ?? {}) as Record<string, unknown>
  const esRenuncia = evento.tipo === 'renuncia_devolucion_procesada'
  const anulada = evento.tipo === 'excedente_devolucion_anulada'
  const deMas = meta.origen === 'pago_de_mas'
  const comprobante = esRenuncia ? null : texto(meta.comprobante_path)
  const monto = Number(meta.monto_devuelto ?? 0)
  const vivienda = textoVivienda(meta.manzana_nombre, meta.vivienda_numero)
  const proyecto = texto(meta.proyecto_nombre)

  return (
    <div className='space-y-4'>
      <Aviso
        icon={anulada ? Ban : CheckCircle2}
        tono={anulada ? 'peligro' : esRenuncia ? 'exito' : 'aviso'}
        etiqueta={
          anulada
            ? 'Devolución anulada'
            : esRenuncia
              ? 'Renuncia cerrada'
              : deMas
                ? 'Pago de más devuelto'
                : 'Excedente devuelto'
        }
        texto={
          anulada
            ? 'El dinero volvió a quedar por devolver'
            : esRenuncia
              ? 'Devolución procesada'
              : 'Devolución registrada al cliente'
        }
      />

      {monto > 0 ? (
        <Banner
          tono={esRenuncia ? 'exito' : 'aviso'}
          etiqueta={
            anulada ? 'Monto que se había registrado' : 'Monto devuelto'
          }
          valor={formatearMoneda(monto)}
        />
      ) : null}

      {esRenuncia && (vivienda || proyecto) ? (
        <Datos titulo='Vivienda de la renuncia'>
          <Dato icon={Home} label='Vivienda' valor={vivienda} />
          <Dato icon={Building2} label='Proyecto' valor={proyecto} />
        </Datos>
      ) : null}

      {anulada ? (
        <>
          <Datos titulo='Anulación'>
            <Dato
              icon={Ban}
              label='Motivo'
              valor={texto(meta.motivo_categoria)}
            />
            <Dato
              icon={UserCheck}
              label='Anulada por'
              valor={texto(meta.anulado_por)}
            />
          </Datos>
          <TextoLibre
            icon={ClipboardList}
            titulo='Detalle de la anulación'
            texto={texto(meta.motivo_detalle)}
          />
        </>
      ) : null}

      <Datos
        titulo={
          anulada ? 'Lo que se había registrado' : 'Detalle de la devolución'
        }
      >
        <Dato
          icon={ArrowDownToLine}
          label='Método'
          valor={texto(meta.metodo_devolucion)}
        />
        <Dato
          icon={Receipt}
          label='N.º comprobante'
          valor={texto(meta.numero_comprobante)}
          copiable
        />
        <Dato
          icon={Calendar}
          label='Fecha de devolución'
          valor={
            texto(meta.fecha_devolucion)
              ? fechaCorta(meta.fecha_devolucion, formatDateCompact)
              : null
          }
        />
        <Dato
          icon={UserCheck}
          label={esRenuncia ? 'Procesado por' : 'Registrado por'}
          valor={texto(meta.procesado_por)}
        />
      </Datos>

      <TextoLibre
        icon={ClipboardList}
        titulo={esRenuncia ? 'Notas de cierre' : 'Observaciones'}
        texto={texto(meta.notas_cierre)}
      />

      {comprobante ? (
        <VistaDocumentoCliente titulo='Comprobante' ruta={comprobante} />
      ) : null}

      {esRenuncia ? (
        <EnlaceExpediente
          consecutivo={meta.consecutivo}
          nota='El expediente tiene el comprobante de devolución y el detalle completo del cierre.'
        />
      ) : null}
    </div>
  )
}
