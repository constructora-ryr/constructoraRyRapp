'use client'

/**
 * Panel de datos del visor de abonos. El monto, el recibo y el estado ya van
 * en el encabezado del visor: aquí solo está lo que falta por saber (de dónde
 * salió el pago, de quién es y cómo va su vivienda).
 */

import {
  Ban,
  Banknote,
  Calendar,
  ChevronRight,
  Hash,
  Home,
  StickyNote,
} from 'lucide-react'

import Link from 'next/link'

import { formatDateCompact, formatDateForDisplay } from '@/lib/utils/date.utils'
import { getShortId } from '@/lib/utils/slug.utils'
import { formatNombreCompleto, toTitleCase } from '@/lib/utils/string.utils'
import {
  BotonCopiar,
  FilaDato,
  ListaDatos,
  SUPERFICIE,
  TITULO_TARJETA,
} from '@/shared/components/detalle'
import { formatCOP, PagoLista, PlacaCasa } from '@/shared/components/list-page'
import { visorArchivoStyles as v } from '@/shared/components/visor-archivo'
import { cn } from '@/shared/utils/helpers'

import { fuenteVisual } from '../lista/fuente-visual'

import { type AbonoParaDetalle } from './useAbonoDetalle'

interface AbonoDetalleSidebarPanelProps {
  abono: AbonoParaDetalle
  estaAnulado: boolean
  canVerCliente?: boolean
  negociacionFinancials?: {
    valorTotal: number
    totalAbonado: number
    saldoPendiente: number
  } | null
}

const TARJETA = cn(SUPERFICIE, 'px-4 py-3.5')
const APOYO = 'text-[13px] leading-snug text-slate-600 dark:text-slate-400'

/** "14890678" → "14.890.678" (solo si es numérico) */
const formatDocumento = (n: string) =>
  /^\d+$/.test(n) ? Number(n).toLocaleString('es-CO') : n

export function AbonoDetalleSidebarPanel({
  abono,
  estaAnulado,
  canVerCliente = false,
  negociacionFinancials,
}: AbonoDetalleSidebarPanelProps) {
  const fuente = fuenteVisual(abono.fuente_pago.tipo)
  const codigoVivienda = `${abono.vivienda.manzana.identificador ?? ''}${abono.vivienda.numero ?? ''}`
  const anulacion = [
    abono.anulado_por_nombre ? `Por ${abono.anulado_por_nombre}` : null,
    abono.fecha_anulacion ? formatDateCompact(abono.fecha_anulacion) : null,
  ]
    .filter(Boolean)
    .join(' · ')

  const cliente = (
    <>
      <PlacaCasa>
        {codigoVivienda || <Home className='h-4 w-4' aria-hidden />}
      </PlacaCasa>
      <span className='min-w-0 flex-1'>
        <span className='block text-sm font-semibold leading-snug text-slate-900 dark:text-white'>
          {formatNombreCompleto(
            `${abono.cliente.nombres} ${abono.cliente.apellidos}`
          )}
        </span>
        <span className={cn(APOYO, 'block tabular-nums')}>
          {toTitleCase(abono.proyecto.nombre)} · CC{'\u00a0'}
          {formatDocumento(abono.cliente.numero_documento)}
        </span>
      </span>
    </>
  )

  return (
    <div className={v.sidebar.container}>
      {/* Anulación: lo primero que hay que ver */}
      {estaAnulado ? (
        <section className='rounded-2xl bg-red-50 px-4 py-3.5 ring-1 ring-inset ring-red-200 dark:bg-red-950/30 dark:ring-red-900'>
          <h2
            className={cn(
              TITULO_TARJETA,
              'flex items-center gap-2 text-red-900 dark:text-red-200'
            )}
          >
            <Ban className='h-4 w-4 text-[#c62828] dark:text-red-400' />
            Abono anulado
          </h2>
          {abono.motivo_categoria ? (
            <p className='mt-1.5 text-sm font-semibold text-slate-900 dark:text-white'>
              {abono.motivo_categoria}
            </p>
          ) : null}
          {abono.motivo_detalle ? (
            <p className='mt-0.5 break-words text-sm text-slate-700 dark:text-slate-300'>
              {abono.motivo_detalle}
            </p>
          ) : null}
          {anulacion ? (
            <p className={cn(APOYO, 'mt-1.5')}>{anulacion}</p>
          ) : null}
        </section>
      ) : null}

      {/* Datos del pago */}
      <section aria-label='Datos del pago' className={TARJETA}>
        <ListaDatos>
          <FilaDato
            icon={fuente.icon}
            tono={fuente.tono}
            label='Fuente de pago'
          >
            {abono.fuente_pago.tipo}
            {abono.fuente_pago.entidad ? (
              <span className={cn(APOYO, 'block font-normal')}>
                {abono.fuente_pago.entidad}
              </span>
            ) : null}
          </FilaDato>
          <FilaDato icon={Calendar} tono='marca' label='Fecha de pago'>
            {formatDateForDisplay(abono.fecha_abono)}
          </FilaDato>
          <FilaDato icon={Banknote} tono='verde' label='Método de pago'>
            {abono.metodo_pago}
          </FilaDato>
          {abono.numero_referencia ? (
            <FilaDato
              icon={Hash}
              label={
                abono.metodo_pago === 'Cheque'
                  ? 'Número de cheque'
                  : 'Número de referencia'
              }
              acciones={
                <BotonCopiar
                  valor={abono.numero_referencia}
                  label='Copiar referencia'
                  mensaje='Referencia copiada'
                />
              }
            >
              <span className='break-all tabular-nums'>
                {abono.numero_referencia}
              </span>
            </FilaDato>
          ) : null}
        </ListaDatos>
      </section>

      {/* Cliente, vivienda y cómo va el pago */}
      <section aria-label='Cliente y vivienda' className={TARJETA}>
        {canVerCliente ? (
          <Link
            href={`/clientes/${getShortId(abono.cliente.id)}`}
            title='Abrir el detalle del cliente'
            className='group -mx-2 -my-1.5 flex items-center gap-3 rounded-lg px-2 py-1.5 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c62828] dark:hover:bg-slate-700/40'
          >
            {cliente}
            <ChevronRight className='h-4 w-4 flex-shrink-0 text-slate-400 transition-colors group-hover:text-[#c62828] dark:group-hover:text-red-400' />
          </Link>
        ) : (
          <div className='flex items-center gap-3'>{cliente}</div>
        )}
        {negociacionFinancials && negociacionFinancials.valorTotal > 0 ? (
          <div className='mt-3.5 border-t border-slate-200 pt-3.5 dark:border-slate-700/60'>
            <PagoLista
              valorTotal={negociacionFinancials.valorTotal}
              saldo={negociacionFinancials.saldoPendiente}
              porcentaje={Math.floor(
                (negociacionFinancials.totalAbonado /
                  negociacionFinancials.valorTotal) *
                  100
              )}
            />
            {negociacionFinancials.saldoPendiente > 0 ? (
              <p className='mt-0.5 text-xs tabular-nums text-slate-600 dark:text-slate-400'>
                {formatCOP(negociacionFinancials.totalAbonado)} abonados hasta
                hoy
              </p>
            ) : null}
          </div>
        ) : null}
      </section>

      {/* Notas */}
      {abono.notas ? (
        <section className={TARJETA}>
          <h2 className={cn(TITULO_TARJETA, 'flex items-center gap-2')}>
            <StickyNote className='h-4 w-4 text-amber-600 dark:text-amber-400' />
            Observaciones
          </h2>
          <p className='mt-1.5 whitespace-pre-line break-words text-sm text-slate-700 dark:text-slate-300'>
            {abono.notas}
          </p>
        </section>
      ) : null}

      {/* Trazabilidad */}
      <p className={cn(APOYO, 'px-1')}>
        Registrado
        {abono.registrado_por_nombre
          ? ` por ${abono.registrado_por_nombre}`
          : ''}{' '}
        el {formatDateCompact(abono.fecha_creacion)}
      </p>
    </div>
  )
}
