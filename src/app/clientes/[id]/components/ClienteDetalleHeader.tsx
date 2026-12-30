'use client'

/**
 * Encabezado del detalle de cliente (EncabezadoDetalle): nombre con su estado,
 * documento copiable, vivienda y proyecto, acciones y el estado de cuenta de
 * la negociación vigente (valor, abonado, saldo y avance).
 */

import type { ReactNode } from 'react'

import { Building2, Copy, Home, Pencil, Receipt, Trash2 } from 'lucide-react'
import { toast } from 'sonner'

import { formatearDocumentoCompleto } from '@/lib/utils/documento.utils'
import { getShortId } from '@/lib/utils/slug.utils'
import { formatNombreCompleto } from '@/lib/utils/string.utils'
import type { Cliente, Negociacion } from '@/modules/clientes/types'
import {
  type AvanceDetalle,
  ChipDato,
  type CifraDetalle,
  EncabezadoDetalle,
  PlacaDetalle,
} from '@/shared/components/detalle'
import {
  BotonIcono,
  BotonPrincipal,
  BotonSecundario,
  formatCOP,
  InsigniaEstado,
} from '@/shared/components/list-page'
import { Tooltip } from '@/shared/components/ui/Tooltip'
import { CLIENTE_ESTADO_BADGE } from '@/shared/config/estados.colors'

import { useResumenNegociacion } from '../tabs/general/hooks/useResumenNegociacion'

interface ClienteDetalleHeaderProps {
  cliente: Cliente
  /** Estado a mostrar (Activo con saldo 0 se muestra como Propietario) */
  estado: string
  /** Negociación vigente (activa o completada), si hay */
  negociacion: Negociacion | null
  /** Botones principales (asignar vivienda, reactivar) */
  acciones?: ReactNode
  /** Muestra el acceso a los abonos del cliente */
  canVerAbonos?: boolean
  /** El código de la casa enlaza a su detalle */
  canVerVivienda?: boolean
  onEditar?: () => void
  onEliminar?: () => void
  /** Motivo por el que no se puede eliminar (deshabilita el botón) */
  motivoNoEliminar?: string | null
}

const iniciales = (c: Cliente) =>
  `${c.nombres?.trim()[0] ?? ''}${c.apellidos?.trim()[0] ?? ''}`.toUpperCase()

interface EstadoDeCuenta {
  cifras: CifraDetalle[]
  avance: AvanceDetalle
}

/** Los mismos totales que la pestaña Negociación (useResumenNegociacion) */
function useEstadoDeCuenta(negociacion: Negociacion): EstadoDeCuenta {
  const {
    totalComprometido,
    valorVivienda,
    interesesTotales,
    totalAbonado,
    saldo,
    pctPagado,
  } = useResumenNegociacion({ negociacion })
  const conIntereses = interesesTotales > 0
  const pagada = pctPagado >= 100 || saldo <= 0
  // 100 % solo si de verdad no queda saldo
  const pct = pagada ? 100 : Math.min(Math.round(pctPagado), 99)
  return {
    cifras: [
      {
        label: conIntereses ? 'Total a pagar' : 'Valor total',
        valor: formatCOP(conIntereses ? totalComprometido : valorVivienda),
      },
      { label: 'Abonado', valor: formatCOP(totalAbonado), tono: 'ok' },
      {
        label: 'Saldo',
        valor: formatCOP(Math.max(0, saldo)),
        tono: pagada ? 'ok' : 'pendiente',
        destacada: true,
      },
    ],
    avance: {
      porcentaje: pct,
      texto: pagada ? 'Pagada por completo' : `${pct}% pagado`,
      detalle: conIntereses
        ? `Vivienda ${formatCOP(valorVivienda)} + intereses`
        : undefined,
    },
  }
}

/** Puente: el hook solo se monta cuando hay negociación con valores */
function ConEstadoDeCuenta({
  negociacion,
  children,
}: {
  negociacion: Negociacion
  children: (cuenta: EstadoDeCuenta) => ReactNode
}) {
  return <>{children(useEstadoDeCuenta(negociacion))}</>
}

export function ClienteDetalleHeader({
  cliente,
  estado,
  negociacion,
  acciones,
  canVerAbonos = false,
  canVerVivienda = false,
  onEditar,
  onEliminar,
  motivoNoEliminar,
}: ClienteDetalleHeaderProps) {
  const nombre = formatNombreCompleto(cliente.nombre_completo)
  const cfg = CLIENTE_ESTADO_BADGE[estado] ?? CLIENTE_ESTADO_BADGE.Interesado

  const vivienda = negociacion?.viviendas
  const codigoVivienda = vivienda
    ? `${vivienda.manzanas?.nombre ?? ''}${vivienda.numero ?? ''}`
    : ''
  const proyecto = vivienda?.manzanas?.proyectos?.nombre

  const copiarDocumento = async () => {
    try {
      await navigator.clipboard.writeText(cliente.numero_documento)
      toast.success('Documento copiado')
    } catch {
      toast.error('No se pudo copiar')
    }
  }

  const encabezado = (cuenta?: EstadoDeCuenta) => (
    <EncabezadoDetalle
      migas={[{ label: 'Clientes', href: '/clientes' }]}
      avatar={<PlacaDetalle>{iniciales(cliente)}</PlacaDetalle>}
      titulo={nombre}
      insignia={
        <InsigniaEstado
          enMarca
          label={cfg.label}
          icon={cfg.icon}
          gradient={cfg.gradient}
          iconFilled={cfg.iconFilled}
        />
      }
      datos={
        <>
          <ChipDato
            icon={Copy}
            onClick={copiarDocumento}
            title='Copiar número de documento'
          >
            {formatearDocumentoCompleto(
              cliente.tipo_documento,
              cliente.numero_documento
            )}
          </ChipDato>
          {codigoVivienda ? (
            <ChipDato
              icon={Home}
              destacado
              href={
                canVerVivienda && vivienda?.id
                  ? `/viviendas/${getShortId(vivienda.id)}`
                  : undefined
              }
              title={canVerVivienda ? 'Abrir el detalle de la casa' : undefined}
            >
              {codigoVivienda}
            </ChipDato>
          ) : null}
          {proyecto ? <ChipDato icon={Building2}>{proyecto}</ChipDato> : null}
        </>
      }
      acciones={
        <>
          {acciones}
          {canVerAbonos && negociacion ? (
            <BotonPrincipal
              variante='enMarca'
              icon={Receipt}
              href={`/abonos/${getShortId(cliente.id)}`}
            >
              Ver abonos
            </BotonPrincipal>
          ) : null}
          {onEditar ? (
            <BotonSecundario enMarca icon={Pencil} onClick={onEditar}>
              Editar
            </BotonSecundario>
          ) : null}
          {onEliminar ? (
            <Tooltip
              content={motivoNoEliminar ?? 'Eliminar cliente'}
              side='bottom'
            >
              {/* span: los botones deshabilitados no disparan el tooltip */}
              <span className='inline-flex'>
                <BotonIcono
                  enMarca
                  icon={Trash2}
                  label='Eliminar cliente'
                  onClick={onEliminar}
                  disabled={!!motivoNoEliminar}
                  sinTitle
                />
              </span>
            </Tooltip>
          ) : null}
        </>
      }
      {...cuenta}
    />
  )

  const conValores =
    negociacion &&
    (negociacion.valor_total_pagar > 0 || negociacion.valor_total > 0)

  return conValores ? (
    <ConEstadoDeCuenta negociacion={negociacion}>
      {encabezado}
    </ConEstadoDeCuenta>
  ) : (
    encabezado()
  )
}
