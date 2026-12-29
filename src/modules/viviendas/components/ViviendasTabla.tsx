/**
 * ViviendasTabla - Vista de tabla para viviendas
 * ✅ COMPONENTE PRESENTACIONAL PURO
 * ✅ DataTable variant='marca' con encabezado carbón y fijo
 * ✅ Colores de estado desde @/shared/config/estados.colors
 *
 * Columnas: Vivienda ("A1" + manzana/casa + proyecto) · Cliente · Estado ·
 * Matrícula y dirección · Pago · Acciones (menú ⋯)
 *
 * En móvil (< md) la misma información se muestra como tarjetas apiladas.
 */

'use client'

import { useMemo } from 'react'

import { type ColumnDef } from '@tanstack/react-table'
import {
  CornerUpRight,
  Home,
  MapPin,
  MoreHorizontal,
  Pencil,
  Phone,
  Trash2,
} from 'lucide-react'

import { toTitleCase } from '@/lib/utils/string.utils'
import {
  formatCOP,
  InsigniaEstado,
  PagoLista,
  PlacaCasa,
  TarjetaLista,
} from '@/shared/components/list-page'
import { DataTable } from '@/shared/components/table/DataTable'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu'
import { VIVIENDA_ESTADO_BADGE } from '@/shared/config/estados.colors'

import type { Vivienda } from '../types'

interface ViviendasTablaProps {
  viviendas: Vivienda[]
  onView?: (vivienda: Vivienda) => void
  onEdit?: (vivienda: Vivienda) => void
  onDelete?: (id: string) => void
  canEdit?: boolean
  canDelete?: boolean
}

// ── Estilos del módulo ───────────────────────────────────────────────────────
const styles = {
  nombre:
    'block whitespace-nowrap text-sm font-semibold leading-snug text-slate-900 dark:text-white',
  secundario:
    'block truncate text-xs tabular-nums text-slate-600 dark:text-slate-400',
  esquinera:
    'inline-flex items-center gap-0.5 whitespace-nowrap text-xs font-bold text-[#c62828] dark:text-red-400',
  vacio: 'text-sm text-slate-500 dark:text-slate-400',
  accionesTrigger:
    'flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 data-[state=open]:bg-slate-100 data-[state=open]:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-slate-200 dark:data-[state=open]:bg-slate-700',
}

// ── Helpers ──────────────────────────────────────────────────────────────────
function configEstado(estado: string) {
  return (
    VIVIENDA_ESTADO_BADGE[estado] ?? {
      label: estado,
      dot: 'bg-slate-400',
      badge: 'bg-slate-100 text-slate-600 ring-slate-500/20',
      icon: Home,
      gradient: 'from-slate-500 to-slate-700',
      iconFilled: false,
    }
  )
}

/** "A1" = manzana + número, como se nombra en toda la app */
const codigoVivienda = (v: Vivienda) => `${v.manzanas?.nombre ?? ''}${v.numero}`

const estaNegociada = (v: Vivienda) => v.estado !== 'Disponible'

/** A1, A2, … A10, B1 (orden natural por manzana y número) */
function compararVivienda(a: Vivienda, b: Vivienda): number {
  const ma = a.manzanas?.nombre ?? ''
  const mb = b.manzanas?.nombre ?? ''
  if (ma !== mb) return ma.localeCompare(mb)
  return (parseInt(a.numero, 10) || 0) - (parseInt(b.numero, 10) || 0)
}

// ── Celdas (compartidas por la tabla y las tarjetas móviles) ─────────────────
function CeldaVivienda({ v }: { v: Vivienda }) {
  const proyecto = toTitleCase(v.manzanas?.proyectos?.nombre)
  return (
    <div className='flex min-w-0 items-center gap-3'>
      <PlacaCasa>{codigoVivienda(v)}</PlacaCasa>
      <span className='min-w-0'>
        <span className={styles.nombre}>
          Manzana {v.manzanas?.nombre ?? '—'} · Casa {v.numero}
        </span>
        <span className='flex flex-wrap items-center gap-x-2'>
          {proyecto ? (
            <span className={styles.secundario}>{proyecto}</span>
          ) : null}
          {v.es_esquinera ? (
            <span className={styles.esquinera}>
              <CornerUpRight className='h-3.5 w-3.5' aria-hidden />
              Esquinera
            </span>
          ) : null}
        </span>
      </span>
    </div>
  )
}

function CeldaCliente({ v }: { v: Vivienda }) {
  const nombre = v.clientes?.nombre_completo
  if (!estaNegociada(v) || !nombre) {
    return (
      <span className='text-sm text-slate-500 dark:text-slate-400'>
        Sin asignar
      </span>
    )
  }
  return (
    <span className='block min-w-0'>
      <span className='block text-sm font-semibold leading-snug text-slate-900 dark:text-white'>
        {toTitleCase(nombre)}
      </span>
      {v.clientes?.telefono && (
        <span className='mt-0.5 flex items-center gap-1 text-xs tabular-nums text-slate-600 dark:text-slate-400'>
          <Phone className='h-3 w-3 shrink-0' />
          {v.clientes.telefono}
        </span>
      )}
    </span>
  )
}

function CeldaEstado({ v }: { v: Vivienda }) {
  const cfg = configEstado(v.estado)
  return (
    <InsigniaEstado
      label={cfg.label}
      icon={cfg.icon}
      gradient={cfg.gradient}
      badge={cfg.badge}
      iconFilled={cfg.iconFilled}
    />
  )
}

function CeldaMatricula({ v }: { v: Vivienda }) {
  if (!v.matricula_inmobiliaria && !v.nomenclatura) {
    return <span className={styles.vacio}>—</span>
  }
  return (
    <span className='block min-w-0'>
      <span className='block truncate text-sm font-medium tabular-nums text-slate-800 dark:text-slate-200'>
        {v.matricula_inmobiliaria || '—'}
      </span>
      {v.nomenclatura && (
        <span className='flex items-center gap-1 text-xs text-slate-600 dark:text-slate-400'>
          <MapPin className='h-3 w-3 shrink-0' />
          <span className='truncate'>{toTitleCase(v.nomenclatura)}</span>
        </span>
      )}
    </span>
  )
}

function CeldaPago({ v }: { v: Vivienda }) {
  const valorTotal = v.valor_total || 0
  if (!estaNegociada(v)) {
    // Disponible: se muestra el precio
    return (
      <span className='block'>
        <span className='text-sm font-semibold tabular-nums text-slate-900 dark:text-white'>
          {formatCOP(valorTotal)}
        </span>
        <span className={styles.secundario}>precio</span>
      </span>
    )
  }
  return (
    <PagoLista
      valorTotal={v.valor_negociado || valorTotal}
      saldo={v.saldo_pendiente || 0}
      porcentaje={Math.floor(v.porcentaje_pagado || 0)}
    />
  )
}

interface MenuAccionesProps {
  v: Vivienda
  onEdit?: (vivienda: Vivienda) => void
  onDelete?: (id: string) => void
  canEdit?: boolean
  canDelete?: boolean
}

function MenuAcciones({
  v,
  onEdit,
  onDelete,
  canEdit,
  canDelete,
}: MenuAccionesProps) {
  const puedeEditar = canEdit && !!onEdit
  // Solo se elimina una vivienda sin negociación
  const puedeEliminar = canDelete && !!onDelete && v.estado === 'Disponible'

  // El detalle se abre con clic en la fila: el menú es solo para acciones
  if (!puedeEditar && !puedeEliminar) return null

  return (
    // Evita que el clic en el menú abra el detalle (la fila/tarjeta es clicable)
    <div
      onClick={e => e.stopPropagation()}
      onKeyDown={e => e.stopPropagation()}
      className='inline-flex'
    >
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type='button'
            aria-label={`Acciones para la vivienda ${codigoVivienda(v)}`}
            className={styles.accionesTrigger}
          >
            <MoreHorizontal className='h-5 w-5' />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end' className='w-44'>
          {puedeEditar && (
            <DropdownMenuItem onClick={() => onEdit?.(v)}>
              <Pencil className='mr-2 h-4 w-4' />
              Editar
            </DropdownMenuItem>
          )}
          {puedeEliminar && (
            <>
              {puedeEditar && <DropdownMenuSeparator />}
              <DropdownMenuItem
                onClick={() => onDelete?.(v.id)}
                className='text-red-600 focus:text-red-700 dark:text-red-400'
              >
                <Trash2 className='mr-2 h-4 w-4' />
                Eliminar
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

// ── Componente ───────────────────────────────────────────────────────────────
export function ViviendasTabla({
  viviendas,
  onView,
  onEdit,
  onDelete,
  canEdit,
  canDelete,
}: ViviendasTablaProps) {
  const accionesProps = { onEdit, onDelete, canEdit, canDelete }

  const columns: ColumnDef<Vivienda>[] = [
    {
      id: 'identificador',
      header: 'Vivienda',
      size: 260,
      accessorFn: row => codigoVivienda(row),
      sortingFn: (a, b) => compararVivienda(a.original, b.original),
      cell: ({ row }) => <CeldaVivienda v={row.original} />,
    },
    {
      id: 'cliente',
      header: 'Cliente',
      size: 240,
      accessorFn: row =>
        estaNegociada(row) ? (row.clientes?.nombre_completo ?? '') : '',
      cell: ({ row }) => <CeldaCliente v={row.original} />,
    },
    {
      accessorKey: 'estado',
      header: 'Estado',
      size: 130,
      cell: ({ row }) => <CeldaEstado v={row.original} />,
    },
    {
      accessorKey: 'matricula_inmobiliaria',
      header: 'Matrícula y dirección',
      size: 200,
      cell: ({ row }) => <CeldaMatricula v={row.original} />,
    },
    // Ordenable: primero las que más deben
    {
      id: 'pago',
      header: 'Pago',
      size: 220,
      accessorFn: row => (estaNegociada(row) ? row.saldo_pendiente || 0 : -1),
      sortDescFirst: true,
      cell: ({ row }) => <CeldaPago v={row.original} />,
    },
    {
      id: 'acciones',
      header: () => <span className='sr-only'>Acciones</span>,
      size: 56,
      enableSorting: false,
      meta: { align: 'right' },
      cell: ({ row }) => <MenuAcciones v={row.original} {...accionesProps} />,
    },
  ]

  const viviendasMovil = useMemo(
    () => [...viviendas].sort(compararVivienda),
    [viviendas]
  )

  return (
    <>
      {/* Móvil: tarjetas apiladas */}
      <ul className='space-y-3 md:hidden'>
        {viviendasMovil.map(v => (
          <TarjetaLista
            key={v.id}
            onAbrir={onView ? () => onView(v) : undefined}
          >
            <div className='flex items-start justify-between gap-2'>
              <CeldaVivienda v={v} />
              <MenuAcciones v={v} {...accionesProps} />
            </div>
            <div className='flex flex-wrap items-center justify-between gap-3'>
              <CeldaCliente v={v} />
              <CeldaEstado v={v} />
            </div>
            <CeldaPago v={v} />
            {v.matricula_inmobiliaria || v.nomenclatura ? (
              <CeldaMatricula v={v} />
            ) : null}
          </TarjetaLista>
        ))}
      </ul>

      {/* Escritorio: tabla */}
      <div className='hidden md:block'>
        <DataTable
          columns={columns}
          data={viviendas}
          pageSize={20}
          initialSorting={[{ id: 'identificador', desc: false }]}
          onRowClick={onView}
          variant='marca'
        />
      </div>
    </>
  )
}
