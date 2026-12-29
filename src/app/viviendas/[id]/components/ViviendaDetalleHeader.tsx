'use client'

/**
 * Encabezado del detalle de vivienda (EncabezadoDetalle): código de la casa
 * con su estado (mismos colores que el listado), proyecto, cliente, estado de
 * cuenta y la acción de editar.
 */

import { Building2, CornerUpRight, Pencil, User } from 'lucide-react'

import { getShortId } from '@/lib/utils/slug.utils'
import type { Vivienda } from '@/modules/viviendas/types'
import { formatCurrency } from '@/modules/viviendas/utils'
import {
  ChipDato,
  EncabezadoDetalle,
  PlacaDetalle,
} from '@/shared/components/detalle'
import { BotonSecundario, InsigniaEstado } from '@/shared/components/list-page'
import { VIVIENDA_ESTADO_BADGE } from '@/shared/config/estados.colors'

export function ViviendaDetalleHeader({
  vivienda,
  onEditar,
}: {
  vivienda: Vivienda
  onEditar?: () => void
}) {
  const cfg =
    VIVIENDA_ESTADO_BADGE[vivienda.estado] ?? VIVIENDA_ESTADO_BADGE.Disponible
  const manzana = vivienda.manzanas?.nombre ?? '?'
  const cliente = vivienda.clientes
  const negociada = !!vivienda.negociacion_id
  const total = vivienda.valor_negociado ?? vivienda.valor_total
  const saldo = Math.max(0, vivienda.saldo_pendiente ?? total)
  const pagada = negociada && saldo <= 0
  const pct = pagada ? 100 : Math.min(vivienda.porcentaje_pagado ?? 0, 99)

  return (
    <EncabezadoDetalle
      migas={[{ label: 'Viviendas', href: '/viviendas' }]}
      avatar={
        <PlacaDetalle tipo='negra'>
          {manzana}
          {vivienda.numero}
        </PlacaDetalle>
      }
      titulo={`Manzana ${manzana} · Casa ${vivienda.numero}`}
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
          <ChipDato icon={Building2}>
            {vivienda.manzanas?.proyectos?.nombre ?? 'Sin proyecto'}
          </ChipDato>
          {vivienda.es_esquinera ? (
            <ChipDato icon={CornerUpRight}>Esquinera</ChipDato>
          ) : null}
          {cliente ? (
            <ChipDato
              icon={User}
              href={`/clientes/${getShortId(cliente.id)}`}
              title='Abrir el detalle del cliente'
            >
              {cliente.nombre_completo}
            </ChipDato>
          ) : null}
        </>
      }
      acciones={
        onEditar ? (
          <BotonSecundario enMarca icon={Pencil} onClick={onEditar}>
            Editar
          </BotonSecundario>
        ) : undefined
      }
      cifras={
        negociada
          ? [
              {
                label: vivienda.valor_negociado
                  ? 'Precio pactado'
                  : 'Valor total',
                valor: formatCurrency(total),
              },
              {
                label: 'Abonado',
                valor: formatCurrency(vivienda.total_abonado ?? 0),
                tono: 'ok',
              },
              {
                label: 'Saldo',
                valor: formatCurrency(saldo),
                tono: pagada ? 'ok' : 'pendiente',
                destacada: true,
              },
            ]
          : [
              {
                label: 'Valor total',
                valor: formatCurrency(total),
                destacada: true,
              },
            ]
      }
      avance={
        negociada
          ? {
              porcentaje: pct,
              texto: pagada ? 'Pagada por completo' : `${pct}% pagado`,
            }
          : undefined
      }
    />
  )
}
