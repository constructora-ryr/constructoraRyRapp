'use client'

/**
 * Clientes con negociación activa para elegir a quién registrarle un abono.
 * Columnas: Cliente (casa, proyecto y cédula) · Fuentes de pago (cuánto ha
 * entrado de cada una) · Saldo y avance · acción "Abonar".
 * En móvil (< md) la misma información va en tarjetas apiladas.
 */

import { useMemo } from 'react'

import { type ColumnDef } from '@tanstack/react-table'
import { ArrowRight, Home } from 'lucide-react'

import { formatNombreCompleto, toTitleCase } from '@/lib/utils/string.utils'
import { ficha } from '@/shared/components/detalle'
import {
  formatCOP,
  PagoLista,
  PlacaCasa,
  TarjetaLista,
} from '@/shared/components/list-page'
import { DataTable } from '@/shared/components/table/DataTable'
import { cn } from '@/shared/utils/helpers'

import type { NegociacionConAbonos } from '../../types'

import { fuenteVisual } from './fuente-visual'

interface ClientesPorAbonarTablaProps {
  negociaciones: NegociacionConAbonos[]
  onAbrir: (negociacion: NegociacionConAbonos) => void
}

const styles = {
  nombre:
    'block text-sm font-semibold leading-snug text-slate-900 dark:text-white',
  secundario: 'block text-xs tabular-nums text-slate-600 dark:text-slate-400',
  // Discreto en reposo; se llena al pasar por la fila, que es la que abre
  botonAbonar:
    'inline-flex h-9 flex-shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-sm font-semibold text-[#c62828] ring-1 ring-inset ring-[#c62828]/30 transition-colors group-hover:bg-[#c62828] group-hover:text-white dark:text-red-300 dark:ring-red-400/40 dark:group-hover:text-white',
}

// ── Helpers ──────────────────────────────────────────────────────────────────

/** "14890678" → "14.890.678" (solo si es numérico) */
const formatDocumento = (n: string | null | undefined) =>
  n && /^\d+$/.test(n) ? Number(n).toLocaleString('es-CO') : (n ?? '')

const nombreDe = (n: NegociacionConAbonos) =>
  formatNombreCompleto(`${n.cliente.nombres} ${n.cliente.apellidos}`)

const codigoVivienda = (n: NegociacionConAbonos) =>
  `${n.vivienda.manzana?.nombre || ''}${n.vivienda.numero || ''}`

/** A1, A2, … A10, B1 (orden natural) */
const compararVivienda = (a: NegociacionConAbonos, b: NegociacionConAbonos) =>
  codigoVivienda(a).localeCompare(codigoVivienda(b), undefined, {
    numeric: true,
  })

const valorTotalDe = (n: NegociacionConAbonos) =>
  n.valor_total_pagar || n.valor_total || 0

// ── Celdas (compartidas por la tabla y las tarjetas) ─────────────────────────

function CeldaCliente({ n }: { n: NegociacionConAbonos }) {
  return (
    <div className='flex min-w-0 items-center gap-3'>
      <PlacaCasa>
        {codigoVivienda(n) || <Home className='h-4 w-4' aria-hidden />}
      </PlacaCasa>
      <span className='min-w-0'>
        <span className={styles.nombre}>{nombreDe(n)}</span>
        <span className={styles.secundario}>
          {n.proyecto?.nombre ? `${toTitleCase(n.proyecto.nombre)} · ` : ''}
          CC{'\u00a0'}
          {formatDocumento(n.cliente.numero_documento)}
        </span>
      </span>
    </div>
  )
}

/** Un ícono por fuente, con su barra de cuánto ha entrado, y el total */
function CeldaFuentes({ n }: { n: NegociacionConAbonos }) {
  if (n.fuentes_pago.length === 0)
    return <span className={styles.secundario}>Sin fuentes de pago</span>

  return (
    <span className='block'>
      <span className='flex flex-wrap gap-1.5'>
        {n.fuentes_pago.map(f => {
          const { icon: Icono, tono, solid } = fuenteVisual(f.tipo)
          const aprobado = f.monto_aprobado || 0
          const recibido = f.monto_recibido || 0
          const pct =
            aprobado > 0
              ? Math.min(100, Math.round((recibido / aprobado) * 100))
              : 0
          const completa = aprobado > 0 && recibido >= aprobado
          return (
            <span
              key={f.id}
              title={`${f.tipo}${f.entidad ? ` · ${f.entidad}` : ''}: ${formatCOP(recibido)} de ${formatCOP(aprobado)}${completa ? ' ✓' : ''}`}
              className='flex w-8 flex-col items-center gap-0.5'
            >
              <span
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-lg',
                  ficha(recibido === 0 ? 'gris' : tono)
                )}
              >
                <Icono className='h-4 w-4' />
              </span>
              <span className='block h-1 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700'>
                <span
                  className={cn('block h-full rounded-full', solid)}
                  style={{ width: `${pct}%` }}
                />
              </span>
            </span>
          )
        })}
      </span>
      <span className={cn(styles.secundario, 'mt-1')}>
        {n.total_abonado
          ? `${formatCOP(n.total_abonado)} abonados`
          : 'Aún sin abonos'}
      </span>
    </span>
  )
}

/**
 * Lo que las fuentes cubren por encima del total (p.ej. un bono de feria que
 * baja el precio sin tocar las fuentes): se le devuelve al cliente. El saldo
 * es lo que falta recibir de las fuentes, así que lo incluye.
 */
const excedenteDe = (n: NegociacionConAbonos) =>
  Math.max(0, (n.total_fuentes_pago || 0) - valorTotalDe(n))

function CeldaPago({ n }: { n: NegociacionConAbonos }) {
  const valorTotal = valorTotalDe(n)
  const excedente = excedenteDe(n)
  const devuelto = n.excedente_devolucion_estado === 'procesada'
  return (
    <div className='min-w-0'>
      <PagoLista
        valorTotal={valorTotal}
        saldo={n.saldo_pendiente || 0}
        porcentaje={Math.floor(n.porcentaje_pagado || 0)}
      />
      {excedente > 0 ? (
        <span
          title={`Las fuentes de pago suman ${formatCOP(n.total_fuentes_pago || 0)}, ${formatCOP(excedente)} más que el total a pagar. Ese excedente ${devuelto ? 'ya se devolvió' : 'se le devuelve'} al cliente.`}
          className={cn(
            'mt-1 inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold tabular-nums ring-1 ring-inset',
            devuelto
              ? 'bg-slate-100 text-slate-600 ring-slate-500/20 dark:bg-slate-700/60 dark:text-slate-300'
              : 'bg-sky-50 text-sky-700 ring-sky-600/20 dark:bg-sky-500/10 dark:text-sky-300'
          )}
        >
          Excedente {formatCOP(excedente)} ·{' '}
          {devuelto ? 'devuelto' : 'por devolver'}
        </span>
      ) : null}
    </div>
  )
}

// ── Componente ───────────────────────────────────────────────────────────────

export function ClientesPorAbonarTabla({
  negociaciones,
  onAbrir,
}: ClientesPorAbonarTablaProps) {
  const columns: ColumnDef<NegociacionConAbonos>[] = [
    {
      id: 'cliente',
      header: 'Vivienda y cliente',
      size: 340,
      accessorFn: row => codigoVivienda(row),
      sortingFn: (a, b) => compararVivienda(a.original, b.original),
      cell: ({ row }) => <CeldaCliente n={row.original} />,
    },
    {
      id: 'fuentes',
      header: 'Fuentes de pago',
      size: 240,
      enableSorting: false,
      cell: ({ row }) => <CeldaFuentes n={row.original} />,
    },
    // Ordenable: primero quien más debe
    {
      id: 'saldo',
      header: 'Saldo y avance',
      size: 240,
      accessorFn: row => row.saldo_pendiente || 0,
      sortDescFirst: true,
      cell: ({ row }) => <CeldaPago n={row.original} />,
    },
    {
      id: 'accion',
      header: () => <span className='sr-only'>Acción</span>,
      size: 130,
      enableSorting: false,
      meta: { align: 'right' },
      cell: () => (
        // La fila entera abre el cliente; el botón lo hace evidente
        <span className={styles.botonAbonar}>
          Abonar
          <ArrowRight className='h-3.5 w-3.5' />
        </span>
      ),
    },
  ]

  // Móvil: mismo orden por vivienda que la tabla
  const enOrden = useMemo(
    () => [...negociaciones].sort(compararVivienda),
    [negociaciones]
  )

  return (
    <>
      {/* Móvil: tarjetas apiladas */}
      <ul className='space-y-3 md:hidden'>
        {enOrden.map(n => (
          <TarjetaLista key={n.id} onAbrir={() => onAbrir(n)}>
            <CeldaCliente n={n} />
            <CeldaPago n={n} />
            <div className='flex items-end justify-between gap-3'>
              <CeldaFuentes n={n} />
              <span className={styles.botonAbonar}>
                Abonar
                <ArrowRight className='h-4 w-4' aria-hidden />
              </span>
            </div>
          </TarjetaLista>
        ))}
      </ul>

      {/* Escritorio: tabla */}
      <div className='hidden md:block'>
        <DataTable
          columns={columns}
          data={negociaciones}
          initialSorting={[{ id: 'cliente', desc: false }]}
          onRowClick={onAbrir}
          pageSize={20}
          variant='marca'
        />
      </div>
    </>
  )
}
