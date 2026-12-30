'use client'

/**
 * Encabezado del detalle de abonos (EncabezadoDetalle): quién es el cliente,
 * su vivienda y cómo va el pago (cifras + barra de avance), con la estrella
 * de Propietario cuando ya terminó de pagar.
 * Las cifras son dinero real de las fuentes: abonado + saldo = total.
 * Si el total no es el precio de la vivienda (intereses del crédito con la
 * constructora o excedente que se devuelve), la línea de la barra lo explica.
 */

import { Building2, ExternalLink, FileText, Home, Star } from 'lucide-react'

import Link from 'next/link'

import { getShortId } from '@/lib/utils/slug.utils'
import { formatNombreCompleto, toTitleCase } from '@/lib/utils/string.utils'
import { useEstadoCuentaPdf } from '@/modules/abonos/components/estado-cuenta-pdf/useEstadoCuentaPdf'
import { inicialesCliente } from '@/modules/abonos/components/lista/fuente-visual'
import type { NegociacionConAbonos } from '@/modules/abonos/types'
import { documentoConTipo } from '@/modules/abonos/utils/documento-cliente'
import {
  ChipDato,
  EncabezadoDetalle,
  PlacaDetalle,
} from '@/shared/components/detalle'
import {
  BotonPrincipal,
  formatCOP,
  InsigniaEstado,
} from '@/shared/components/list-page'

export interface MetricasAbonos {
  valorVivienda: number
  totalComprometido: number
  interesesTotales: number
  totalAbonado: number
  totalRecibido: number
  saldoPendiente: number
  porcentajePagado: number
  porcentajeRecibido: number
}

interface HeaderClienteProps {
  negociacion: NegociacionConAbonos
  metricas: MetricasAbonos
  /** Lo que las fuentes cubren por encima del total a pagar */
  excedente?: number
  canVerCliente?: boolean
  /** El código de la casa enlaza a su detalle */
  canVerVivienda?: boolean
}

export function HeaderCliente({
  negociacion,
  metricas,
  excedente = 0,
  canVerCliente = false,
  canVerVivienda = false,
}: HeaderClienteProps) {
  const { cliente, vivienda, proyecto } = negociacion
  const estadoCuenta = useEstadoCuentaPdf(negociacion.id)
  const propietario =
    negociacion.estado === 'Completada' || metricas.saldoPendiente <= 0
  const nombre = formatNombreCompleto(`${cliente.nombres} ${cliente.apellidos}`)
  const codigoVivienda = `${vivienda.manzana?.nombre || ''}${vivienda.numero || ''}`
  const tieneIntereses = metricas.interesesTotales > 0
  const saldo = Math.max(0, metricas.saldoPendiente)

  const pct = Math.min(Math.max(metricas.porcentajeRecibido, 0), 100)
  // 100 % solo si de verdad no queda saldo
  const pctTexto = propietario ? 100 : Math.min(Math.floor(pct), 99)

  const titulo = canVerCliente ? (
    <Link
      href={`/clientes/${getShortId(cliente.id)}`}
      className='group inline-flex items-center gap-2'
      title='Abrir el detalle del cliente'
    >
      <span className='underline-offset-4 group-hover:underline'>{nombre}</span>
      <ExternalLink className='h-5 w-5 shrink-0' />
    </Link>
  ) : (
    nombre
  )

  return (
    <EncabezadoDetalle
      migas={[
        { label: 'Abonos', href: '/abonos' },
        { label: 'Registrar', href: '/abonos/registrar' },
      ]}
      avatar={<PlacaDetalle>{inicialesCliente(cliente)}</PlacaDetalle>}
      titulo={titulo}
      insignia={
        propietario ? (
          <InsigniaEstado
            label='Propietario'
            enMarca
            icon={Star}
            gradient='from-amber-400 to-orange-500'
            iconFilled
          />
        ) : undefined
      }
      datos={
        <>
          <ChipDato>
            {documentoConTipo(cliente.tipo_documento, cliente.numero_documento)}
          </ChipDato>
          {codigoVivienda ? (
            <ChipDato
              icon={Home}
              destacado
              href={
                canVerVivienda && vivienda.id
                  ? `/viviendas/${getShortId(vivienda.id)}`
                  : undefined
              }
              title={canVerVivienda ? 'Abrir el detalle de la casa' : undefined}
            >
              {codigoVivienda}
            </ChipDato>
          ) : null}
          {proyecto?.nombre ? (
            <ChipDato icon={Building2}>{toTitleCase(proyecto.nombre)}</ChipDato>
          ) : null}
        </>
      }
      acciones={
        <BotonPrincipal
          variante='enMarca'
          icon={FileText}
          onClick={() => void estadoCuenta.generar()}
          cargando={estadoCuenta.generando}
        >
          Estado de cuenta
        </BotonPrincipal>
      }
      cifras={[
        {
          label: tieneIntereses ? 'Total con intereses' : 'Total a pagar',
          valor: formatCOP(metricas.totalComprometido),
        },
        {
          label: 'Abonado',
          valor: formatCOP(metricas.totalRecibido),
          tono: 'ok',
        },
        {
          label: 'Saldo',
          valor: formatCOP(saldo),
          tono: saldo > 0 ? 'pendiente' : 'ok',
          destacada: true,
        },
      ]}
      avance={{
        porcentaje: pct,
        texto: `${pctTexto}% pagado`,
        detalle: tieneIntereses ? (
          <>
            Vivienda {formatCOP(metricas.valorVivienda)} + intereses del crédito
            con la constructora {formatCOP(metricas.interesesTotales)}
          </>
        ) : excedente > 0 ? (
          <>
            Vivienda {formatCOP(metricas.valorVivienda)} + excedente{' '}
            {formatCOP(excedente)} que se devuelve al cliente
          </>
        ) : undefined,
      }}
    />
  )
}
