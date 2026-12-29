'use client'

import { Ban, Download, FileText, Loader2, Pencil } from 'lucide-react'

import { formatCOP } from '@/shared/components/list-page'
import {
  VisorArchivoModal,
  VisorArchivoPreview,
  tipoDeArchivo,
  visorArchivoStyles as v,
  type VisorNavegacion,
} from '@/shared/components/visor-archivo'
import { ABONO_ESTADO_BADGE } from '@/shared/config/estados.colors'

import { formatearNumeroRecibo } from '../../utils/formato-recibo'
import { fuenteVisual } from '../lista/fuente-visual'
import { ModalAnularAbono } from '../modal-anular-abono'

import { AbonoDetalleSidebarPanel } from './AbonoDetalleSidebarPanel'
import { type AbonoParaDetalle, useAbonoDetalle } from './useAbonoDetalle'

const ROJO_MARCA = 'from-[#d42f2f] via-[#c62828] to-[#8e1620]'

interface AbonoDetalleModalProps {
  abono: AbonoParaDetalle | null
  isOpen: boolean
  onClose: () => void
  onEditar?: (abono: AbonoParaDetalle) => void
  onAnulado?: () => void
  canEditar?: boolean
  canAnular?: boolean
  canVerCliente?: boolean
  /** Datos financieros de la negociacion (del parent — evita fetch redundante) */
  negociacionFinancials?: {
    valorTotal: number
    totalAbonado: number
    saldoPendiente: number
  } | null
  /** Pasar al abono anterior/siguiente sin cerrar (botones y ← →) */
  navegacion?: Omit<VisorNavegacion, 'nombre'>
}

export function AbonoDetalleModal({
  abono,
  isOpen,
  onEditar,
  onClose,
  onAnulado,
  canEditar,
  canAnular,
  canVerCliente,
  negociacionFinancials,
  navegacion,
}: AbonoDetalleModalProps) {
  const {
    comprobanteUrl,
    tieneComprobante,
    esNegociacionActiva,
    estaAnulado,
    esRenuncia,
    generandoRecibo,
    showModalAnular,
    setShowModalAnular,
    esAdmin,
    viviendaLabel,
    handleDescargarComprobante,
    handleGenerarRecibo,
    handleAbonoAnulado,
  } = useAbonoDetalle({
    abono,
    negociacionFinancials,
    onAnulado: () => {
      onAnulado?.()
      onClose()
    },
  })

  if (!abono) return null

  const fuente = fuenteVisual(abono.fuente_pago.tipo)
  const FuenteIcono = fuente.icon
  const estado =
    ABONO_ESTADO_BADGE[
      estaAnulado ? 'Anulado' : esRenuncia ? 'Renuncia' : 'Activo'
    ]
  const EstadoIcono = estado.icon
  const recibo = formatearNumeroRecibo(abono.numero_recibo)
  const nav = navegacion ? { ...navegacion, nombre: 'Abono' } : undefined

  const acciones = (
    <>
      {tieneComprobante ? (
        <button
          type='button'
          onClick={handleDescargarComprobante}
          className={v.accion.btn}
          title='Descargar comprobante original'
        >
          <Download className='h-4 w-4' />
          <span className={v.accion.label}>Comprobante</span>
        </button>
      ) : null}

      <button
        type='button'
        onClick={handleGenerarRecibo}
        disabled={generandoRecibo}
        className={v.accion.btn}
        title='Generar recibo oficial en PDF'
      >
        {generandoRecibo ? (
          <Loader2 className='h-4 w-4 animate-spin' />
        ) : (
          <FileText className='h-4 w-4' />
        )}
        <span className={v.accion.label}>Generar recibo</span>
      </button>

      {esNegociacionActiva && !estaAnulado ? (
        <>
          {(esAdmin || canEditar) && onEditar ? (
            <button
              type='button'
              onClick={() => {
                onEditar(abono)
                onClose()
              }}
              className={v.accion.btn}
              title='Editar este abono'
            >
              <Pencil className='h-4 w-4' />
              <span className={v.accion.label}>Editar</span>
            </button>
          ) : null}
          {esAdmin || canAnular ? (
            <button
              type='button'
              onClick={() => setShowModalAnular(true)}
              className={v.accion.btnDanger}
              title='Anular este abono'
            >
              <Ban className='h-4 w-4' />
              <span className={v.accion.label}>Anular</span>
            </button>
          ) : null}
        </>
      ) : null}
    </>
  )

  return (
    <VisorArchivoModal
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel={`Detalle del abono ${recibo}`}
      // Rojo de marca; en gris si el abono ya no cuenta
      gradient={estaAnulado ? 'from-zinc-600 to-zinc-800' : ROJO_MARCA}
      icono={
        estaAnulado ? (
          <Ban className='h-5 w-5' />
        ) : (
          <FuenteIcono className='h-5 w-5' />
        )
      }
      titulo={
        <span className={estaAnulado ? 'line-through' : undefined}>
          {formatCOP(Number(abono.monto))}
        </span>
      }
      insignia={
        <span className={v.accion.insignia}>
          <EstadoIcono className='h-3 w-3' />
          {estado.label}
        </span>
      }
      subtitulo={`Recibo ${recibo} · ${abono.fuente_pago.tipo}`}
      acciones={acciones}
      navegacion={nav}
      tecladoActivo={!showModalAnular}
      extra={
        showModalAnular ? (
          <ModalAnularAbono
            abono={{
              id: abono.id,
              numero_recibo: abono.numero_recibo,
              monto: abono.monto,
              fecha_abono: abono.fecha_abono,
              cliente_nombre:
                `${abono.cliente.nombres} ${abono.cliente.apellidos}`.trim(),
              vivienda_info: viviendaLabel,
              proyecto_nombre: abono.proyecto.nombre,
              fuente_tipo: abono.fuente_pago.tipo,
            }}
            onAnulacionExitosa={() => {
              setShowModalAnular(false)
              handleAbonoAnulado()
            }}
            onClose={() => setShowModalAnular(false)}
          />
        ) : null
      }
    >
      <VisorArchivoPreview
        url={comprobanteUrl}
        tipo={tipoDeArchivo(null, abono.comprobante_url)}
        titulo='Comprobante de pago'
        sinArchivo={
          tieneComprobante
            ? undefined
            : {
                titulo: 'Sin comprobante adjunto',
                descripcion:
                  'No se adjuntó comprobante al registrar este abono',
              }
        }
        marcaAgua={estaAnulado ? 'ANULADO' : undefined}
        onDescargar={handleDescargarComprobante}
        acento={ROJO_MARCA}
        // En celular, sin archivo que mostrar, los datos suben
        className={tieneComprobante ? undefined : 'min-h-[17rem]'}
        navegacion={nav}
      />
      <AbonoDetalleSidebarPanel
        abono={abono}
        estaAnulado={estaAnulado}
        canVerCliente={canVerCliente}
        negociacionFinancials={negociacionFinancials}
      />
    </VisorArchivoModal>
  )
}
