/**
 * ProyectosTabla - Vista de tabla para proyectos
 * ✅ COMPONENTE PRESENTACIONAL PURO
 * ✅ DataTable variant='marca' con encabezado carbón y fijo
 *
 * Columnas: Proyecto (+ ubicación) · Estado · Manzanas · Inventario
 * (vendidas / disponibles / por crear) · Acciones (menú ⋯)
 *
 * En móvil (< md) la misma información se muestra como tarjetas apiladas.
 */

'use client'

import { type ColumnDef } from '@tanstack/react-table'
import {
  Archive,
  ArchiveRestore,
  Building2,
  MapPin,
  MoreHorizontal,
  Pencil,
  Trash2,
} from 'lucide-react'

import { toTitleCase } from '@/lib/utils/string.utils'
import { PlacaCasa, TarjetaLista } from '@/shared/components/list-page'
import { DataTable } from '@/shared/components/table/DataTable'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu'

import type { Proyecto } from '../types'
import { calcularInventario } from '../utils/inventario'

import { InsigniaProyecto } from './InsigniaProyecto'
import { InventarioProyecto } from './InventarioProyecto'

interface ProyectosTablaProps {
  proyectos: Proyecto[]
  onEdit?: (proyecto: Proyecto) => void
  onDelete?: (id: string) => void
  onView?: (proyecto: Proyecto) => void
  onArchive?: (id: string) => void
  onRestore?: (id: string) => void
  canEdit?: boolean
  canDelete?: boolean
}

// ── Estilos del módulo ───────────────────────────────────────────────────────
const styles = {
  nombre:
    'block text-sm font-semibold leading-snug text-slate-900 dark:text-white',
  secundario:
    'flex items-center gap-1 truncate text-xs text-slate-600 dark:text-slate-400',
  accionesTrigger:
    'flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 data-[state=open]:bg-slate-100 data-[state=open]:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-slate-200 dark:data-[state=open]:bg-slate-700',
}

// ── Celdas (compartidas por la tabla y las tarjetas móviles) ─────────────────
function CeldaProyecto({ p }: { p: Proyecto }) {
  return (
    <div className='flex min-w-0 items-center gap-3'>
      <PlacaCasa>
        <Building2 className='h-5 w-5' aria-hidden />
      </PlacaCasa>
      <span className='min-w-0'>
        <span className={styles.nombre} title={toTitleCase(p.nombre)}>
          {toTitleCase(p.nombre)}
        </span>
        {p.ubicacion && (
          <span className={styles.secundario}>
            <MapPin className='h-3 w-3 shrink-0' />
            <span className='truncate'>{toTitleCase(p.ubicacion)}</span>
          </span>
        )}
      </span>
    </div>
  )
}

function CeldaManzanas({ p }: { p: Proyecto }) {
  const n = p.manzanas.length
  return (
    <span className='flex items-baseline gap-1.5 text-sm text-slate-600 dark:text-slate-400'>
      <span className='font-[family-name:var(--font-jakarta)] text-base font-bold tabular-nums tracking-tight text-slate-900 dark:text-white'>
        {n}
      </span>
      {n === 1 ? 'manzana' : 'manzanas'}
    </span>
  )
}

interface MenuAccionesProps {
  p: Proyecto
  onEdit?: (proyecto: Proyecto) => void
  onDelete?: (id: string) => void
  onArchive?: (id: string) => void
  onRestore?: (id: string) => void
  canEdit?: boolean
  canDelete?: boolean
}

function MenuAcciones({
  p,
  onEdit,
  onDelete,
  onArchive,
  onRestore,
  canEdit,
  canDelete,
}: MenuAccionesProps) {
  const puedeEditar = canEdit && !!onEdit && !p.archivado
  const puedeArchivar = canEdit && !!onArchive && !p.archivado
  const puedeRestaurar = canEdit && !!onRestore && p.archivado
  const muestraEliminar = canDelete && !!onDelete
  // Solo se elimina un proyecto sin manzanas
  const tieneManzanas = p.manzanas.length > 0

  // El detalle se abre con clic en la fila: el menú es solo para acciones
  if (!puedeEditar && !puedeArchivar && !puedeRestaurar && !muestraEliminar) {
    return null
  }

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
            aria-label={`Acciones para ${toTitleCase(p.nombre)}`}
            className={styles.accionesTrigger}
          >
            <MoreHorizontal className='h-5 w-5' />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end' className='w-52'>
          {puedeEditar && (
            <DropdownMenuItem onClick={() => onEdit?.(p)}>
              <Pencil className='mr-2 h-4 w-4' />
              Editar
            </DropdownMenuItem>
          )}
          {puedeArchivar && (
            <DropdownMenuItem onClick={() => onArchive?.(p.id)}>
              <Archive className='mr-2 h-4 w-4' />
              Archivar
            </DropdownMenuItem>
          )}
          {puedeRestaurar && (
            <DropdownMenuItem onClick={() => onRestore?.(p.id)}>
              <ArchiveRestore className='mr-2 h-4 w-4' />
              Restaurar
            </DropdownMenuItem>
          )}
          {muestraEliminar && (
            <>
              {(puedeEditar || puedeArchivar || puedeRestaurar) && (
                <DropdownMenuSeparator />
              )}
              <DropdownMenuItem
                disabled={tieneManzanas}
                onClick={() => !tieneManzanas && onDelete?.(p.id)}
                className='text-red-600 focus:text-red-700 dark:text-red-400'
              >
                <Trash2 className='mr-2 h-4 w-4' />
                <span className='flex flex-col'>
                  Eliminar
                  {tieneManzanas && (
                    <span className='text-[11px] font-normal text-slate-500'>
                      Tiene manzanas: archívalo
                    </span>
                  )}
                </span>
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

// ── Componente ───────────────────────────────────────────────────────────────
export function ProyectosTabla({
  proyectos,
  onEdit,
  onDelete,
  onView,
  onArchive,
  onRestore,
  canEdit,
  canDelete,
}: ProyectosTablaProps) {
  const accionesProps = {
    onEdit,
    onDelete,
    onArchive,
    onRestore,
    canEdit,
    canDelete,
  }

  const columns: ColumnDef<Proyecto>[] = [
    {
      accessorKey: 'nombre',
      header: 'Proyecto',
      size: 300,
      cell: ({ row }) => <CeldaProyecto p={row.original} />,
    },
    {
      id: 'estado',
      accessorFn: row => (row.archivado ? 'zz_archivado' : row.estado),
      header: 'Estado',
      size: 160,
      cell: ({ row }) => <InsigniaProyecto proyecto={row.original} />,
    },
    {
      id: 'manzanas',
      accessorFn: row => row.manzanas.length,
      header: 'Manzanas',
      size: 130,
      cell: ({ row }) => <CeldaManzanas p={row.original} />,
    },
    {
      id: 'inventario',
      accessorFn: row => calcularInventario(row.manzanas).pct,
      header: 'Inventario',
      size: 460,
      sortDescFirst: true,
      cell: ({ row }) => <InventarioProyecto proyecto={row.original} />,
    },
    {
      id: 'acciones',
      header: () => <span className='sr-only'>Acciones</span>,
      size: 56,
      enableSorting: false,
      meta: { align: 'right' },
      cell: ({ row }) => <MenuAcciones p={row.original} {...accionesProps} />,
    },
  ]

  return (
    <>
      {/* Móvil: tarjetas apiladas */}
      <ul className='space-y-3 md:hidden'>
        {proyectos.map(p => (
          <TarjetaLista
            key={p.id}
            onAbrir={onView ? () => onView(p) : undefined}
          >
            <div className='flex items-start justify-between gap-2'>
              <CeldaProyecto p={p} />
              <MenuAcciones p={p} {...accionesProps} />
            </div>
            <div className='flex flex-wrap items-center justify-between gap-3'>
              <CeldaManzanas p={p} />
              <InsigniaProyecto proyecto={p} />
            </div>
            <InventarioProyecto proyecto={p} />
          </TarjetaLista>
        ))}
      </ul>

      {/* Escritorio: tabla */}
      <div className='hidden md:block'>
        <DataTable
          columns={columns}
          data={proyectos}
          pageSize={20}
          onRowClick={onView}
          variant='marca'
        />
      </div>
    </>
  )
}
