/**
 * DataTable - Componente de tabla genérico y reutilizable
 * ✅ Basado en TanStack Table v8
 * ✅ Ordenamiento por columnas
 * ✅ Paginación
 * ✅ Diseño premium con glassmorphism
 * ✅ Dark mode completo
 * ✅ Responsive
 * ✅ variant='clean': encabezado neutro y fijo al hacer scroll, filas sin
 *    rayado, alineación por columna con `meta: { align }`
 * ✅ variant='marca': 'clean' con encabezado carbón, filas más altas con
 *    acento rojo al pasar el cursor, y abiertas también con el teclado
 */

'use client'

import { Fragment, useState, type ReactNode } from 'react'

import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type RowData,
  type SortingState,
} from '@tanstack/react-table'
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronsUpDown,
} from 'lucide-react'

import { FormSelect } from '@/shared/components/ui/form-select'
import { cn } from '@/shared/utils/helpers'

declare module '@tanstack/react-table' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    /** Alineación de encabezado y celdas (por defecto: center en 'gradient', left en 'clean') */
    align?: 'left' | 'center' | 'right'
  }
}

type Align = 'left' | 'center' | 'right'

const ALIGN_FLEX: Record<Align, string> = {
  left: 'justify-start text-left',
  center: 'justify-center text-center',
  right: 'justify-end text-right',
}

const ALIGN_TEXT: Record<Align, string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
}

interface DataTableProps<TData> {
  columns: ColumnDef<TData>[]
  data: TData[]
  gradientColor?: 'orange' | 'green' | 'cyan' | 'pink' | 'blue' | 'purple'
  pageSize?: number
  showPagination?: boolean
  initialSorting?: SortingState
  onRowClick?: (row: TData) => void
  compact?: boolean
  /** 'gradient' (estilo anterior), 'clean' (neutro) o 'marca' (listas principales) */
  variant?: 'gradient' | 'clean' | 'marca'
  /** Solo 'clean': encabezado con degradado del módulo, p.ej. 'from-cyan-600 via-indigo-600 to-violet-600 dark:from-cyan-700 dark:via-indigo-700 dark:to-violet-800' */
  headerGradient?: string
  /**
   * Separadores entre filas de distinto grupo (p.ej. por mes). Solo se
   * muestran cuando la tabla está ordenada por una de `columnas`.
   */
  rowGroups?: RowGroups<TData>
}

interface RowGroups<TData> {
  columnas: string[]
  clave: (row: TData) => string
  render: (clave: string, row: TData) => ReactNode
}

const gradientClasses = {
  orange: {
    header:
      'from-orange-600 via-amber-600 to-yellow-600 dark:from-orange-700 dark:via-amber-700 dark:to-amber-800',
    border: 'border-orange-400/50',
    hover: 'hover:bg-orange-50/80 dark:hover:bg-orange-900/20',
    shadow: 'shadow-orange-500/10',
  },
  green: {
    header:
      'from-green-600 via-emerald-600 to-teal-600 dark:from-green-700 dark:via-emerald-700 dark:to-teal-800',
    border: 'border-green-400/50',
    hover: 'hover:bg-green-50/80 dark:hover:bg-green-900/20',
    shadow: 'shadow-green-500/10',
  },
  cyan: {
    header:
      'from-cyan-600 via-blue-600 to-indigo-600 dark:from-cyan-700 dark:via-blue-700 dark:to-indigo-800',
    border: 'border-cyan-400/50',
    hover: 'hover:bg-cyan-50/80 dark:hover:bg-cyan-900/20',
    shadow: 'shadow-cyan-500/10',
  },
  pink: {
    header: 'from-pink-600 via-purple-600 to-indigo-600',
    border: 'border-pink-400/50',
    hover: 'hover:bg-pink-50/80 dark:hover:bg-pink-900/20',
    shadow: 'shadow-pink-500/10',
  },
  blue: {
    header:
      'from-blue-600 via-indigo-600 to-purple-600 dark:from-blue-700 dark:via-indigo-700 dark:to-purple-800',
    border: 'border-blue-400/50',
    hover: 'hover:bg-blue-50/80 dark:hover:bg-blue-900/20',
    shadow: 'shadow-blue-500/10',
  },
  purple: {
    header: 'from-purple-600 via-indigo-600 to-pink-600',
    border: 'border-purple-400/50',
    hover: 'hover:bg-purple-50/80 dark:hover:bg-purple-900/20',
    shadow: 'shadow-purple-500/10',
  },
}

export function DataTable<TData>({
  columns,
  data,
  gradientColor = 'orange',
  pageSize = 20,
  showPagination = true,
  initialSorting = [],
  onRowClick,
  compact = false,
  variant = 'gradient',
  headerGradient,
  rowGroups,
}: DataTableProps<TData>) {
  const marca = variant === 'marca'
  const clean = variant === 'clean' || marca
  // En 'gradient' solo se alinea si la columna lo pide: así las tablas
  // existentes se ven exactamente igual que antes
  const alignOf = (a?: Align): Align | undefined =>
    a ?? (clean ? 'left' : undefined)
  const alignText = (a?: Align) => {
    const al = alignOf(a)
    return al ? ALIGN_TEXT[al] : undefined
  }
  const [sorting, setSorting] = useState<SortingState>(initialSorting)
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize })

  const theme = gradientClasses[gradientColor]
  const agrupar =
    !!rowGroups && rowGroups.columnas.includes(sorting[0]?.id ?? '')

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    state: {
      sorting,
      pagination,
    },
  })

  return (
    <div
      className={cn(
        clean
          ? // Sin overflow-hidden en escritorio para que el encabezado pueda ser sticky
            'relative rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700/60 dark:bg-slate-800/60 dark:shadow-none'
          : cn(
              'relative overflow-hidden rounded-xl border border-gray-200/50 bg-white shadow-2xl dark:border-gray-700/50 dark:bg-gray-800',
              theme.shadow
            )
      )}
    >
      {/* Tabla */}
      <div
        className={
          clean ? 'overflow-x-auto lg:overflow-visible' : 'overflow-x-auto'
        }
      >
        <table className='w-full'>
          {/* Header con gradiente premium */}
          <thead
            className={
              clean
                ? cn(
                    'sticky top-0 z-10 [&_th:first-child]:rounded-tl-2xl [&_th:last-child]:rounded-tr-2xl',
                    marca
                      ? 'bg-zinc-900 dark:bg-zinc-950'
                      : headerGradient
                        ? cn('bg-gradient-to-r shadow-sm', headerGradient)
                        : 'bg-slate-50/95 backdrop-blur supports-[backdrop-filter]:bg-slate-50/80 dark:bg-slate-800/95'
                  )
                : cn('border-b-2 bg-gradient-to-r', theme.header, theme.border)
            }
          >
            {table.getHeaderGroups().map(headerGroup => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map(header => (
                  <th
                    key={header.id}
                    className={cn(
                      marca
                        ? 'text-[13px] font-semibold text-white first:pl-6'
                        : clean
                          ? headerGradient
                            ? 'text-[11px] font-semibold uppercase tracking-wider text-white'
                            : 'border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-700 dark:text-slate-400'
                          : 'text-xs font-bold uppercase tracking-wider text-white',
                      compact ? 'px-3 py-2' : 'px-4 py-3.5',
                      clean && (marca ? 'px-4 py-3' : 'px-4 py-2.5'),
                      alignText(header.column.columnDef.meta?.align),
                      header.column.getCanSort() &&
                        (clean
                          ? headerGradient || marca
                            ? 'cursor-pointer select-none transition-colors hover:bg-white/10'
                            : 'cursor-pointer select-none transition-colors hover:text-slate-800 dark:hover:text-slate-200'
                          : 'cursor-pointer select-none transition-all hover:bg-white/10')
                    )}
                    onClick={header.column.getToggleSortingHandler()}
                    style={{
                      width:
                        header.getSize() !== 150 ? header.getSize() : undefined,
                    }}
                  >
                    <div
                      className={cn(
                        'flex items-center',
                        clean ? 'gap-1' : 'gap-2',
                        ALIGN_FLEX[
                          alignOf(header.column.columnDef.meta?.align) ??
                            'center'
                        ]
                      )}
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                      {/* Indicador de ordenamiento */}
                      {header.column.getCanSort() && (
                        <span>
                          {header.column.getIsSorted() === 'asc' ? (
                            <ChevronUp
                              className={clean ? 'h-3.5 w-3.5' : 'h-4 w-4'}
                            />
                          ) : header.column.getIsSorted() === 'desc' ? (
                            <ChevronDown
                              className={clean ? 'h-3.5 w-3.5' : 'h-4 w-4'}
                            />
                          ) : (
                            <ChevronsUpDown
                              className={
                                clean
                                  ? 'h-3.5 w-3.5 opacity-30'
                                  : 'h-4 w-4 opacity-40'
                              }
                            />
                          )}
                        </span>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            ))}
          </thead>

          {/* Body con hover effects premium */}
          <tbody
            className={
              clean
                ? 'divide-y divide-slate-100 dark:divide-slate-700/50'
                : 'divide-y divide-gray-200 dark:divide-gray-700'
            }
          >
            {table.getRowModel().rows.length > 0 ? (
              table.getRowModel().rows.map((row, idx, filas) => {
                const clave = agrupar ? rowGroups.clave(row.original) : ''
                const nuevoGrupo =
                  agrupar &&
                  (idx === 0 ||
                    rowGroups.clave(filas[idx - 1].original) !== clave)
                return (
                  <Fragment key={row.id}>
                    {nuevoGrupo && (
                      <tr>
                        <td
                          colSpan={row.getVisibleCells().length}
                          className='p-0'
                        >
                          {rowGroups.render(clave, row.original)}
                        </td>
                      </tr>
                    )}
                    <tr
                      onClick={
                        onRowClick ? () => onRowClick(row.original) : undefined
                      }
                      tabIndex={marca && onRowClick ? 0 : undefined}
                      onKeyDown={
                        marca && onRowClick
                          ? e => {
                              // Solo la fila: el menú de acciones usa Enter
                              if (
                                e.key === 'Enter' &&
                                e.target === e.currentTarget
                              )
                                onRowClick(row.original)
                            }
                          : undefined
                      }
                      className={cn(
                        clean
                          ? cn(
                              'group transition-colors hover:bg-slate-50 dark:hover:bg-slate-700/30',
                              marca &&
                                'focus-visible:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#c62828] dark:focus-visible:bg-slate-700/30'
                            )
                          : cn(
                              'group transition-all duration-200',
                              theme.hover,
                              idx % 2 === 0
                                ? 'bg-white dark:bg-gray-800'
                                : 'bg-gray-50/30 dark:bg-gray-800/30'
                            ),
                        onRowClick && 'cursor-pointer'
                      )}
                    >
                      {row.getVisibleCells().map(cell => (
                        <td
                          key={cell.id}
                          className={cn(
                            clean
                              ? cn(
                                  'text-sm text-slate-700 dark:text-slate-300',
                                  marca
                                    ? 'px-4 py-3.5 transition-shadow first:pl-6 group-hover:first:shadow-[inset_4px_0_0_#c62828]'
                                    : 'px-4 py-2.5'
                                )
                              : cn(
                                  'text-sm text-gray-700 dark:text-gray-300',
                                  compact ? 'px-3 py-2' : 'px-4 py-3.5'
                                ),
                            alignText(cell.column.columnDef.meta?.align)
                          )}
                        >
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext()
                          )}
                        </td>
                      ))}
                    </tr>
                  </Fragment>
                )
              })
            ) : (
              <tr>
                <td
                  colSpan={columns.length}
                  className='px-4 py-12 text-center text-sm text-gray-500 dark:text-gray-400'
                >
                  No se encontraron resultados
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Paginación moderna y compacta - Mostrar siempre */}
      {showPagination && marca && (
        <PieMarca
          desde={
            data.length > 0 ? pagination.pageIndex * pagination.pageSize + 1 : 0
          }
          hasta={Math.min(
            (pagination.pageIndex + 1) * pagination.pageSize,
            data.length
          )}
          total={data.length}
          porPagina={pagination.pageSize}
          onPorPagina={n => table.setPageSize(n)}
          onAnterior={
            table.getCanPreviousPage() ? () => table.previousPage() : undefined
          }
          onSiguiente={
            table.getCanNextPage() ? () => table.nextPage() : undefined
          }
        />
      )}
      {showPagination && !marca && (
        <div
          className={
            clean
              ? 'flex items-center justify-between rounded-b-2xl border-t border-slate-200 px-4 py-2.5 dark:border-slate-700/60'
              : 'flex items-center justify-between border-t border-gray-200/50 bg-gradient-to-r from-white/95 via-gray-50/95 to-white/95 px-4 py-2.5 backdrop-blur-xl dark:border-gray-700/50 dark:from-gray-800/95 dark:via-gray-800/90 dark:to-gray-800/95'
          }
        >
          {/* Contador compacto + Selector de items por página */}
          <div className='flex items-center gap-2'>
            <div className='flex items-center gap-1 rounded-full border border-gray-200 bg-gray-100 px-2.5 py-1 dark:border-gray-600 dark:bg-gray-700/50'>
              <span className='text-xs font-semibold text-gray-900 dark:text-gray-100'>
                {data.length > 0
                  ? table.getState().pagination.pageIndex *
                      table.getState().pagination.pageSize +
                    1
                  : 0}
                -
                {Math.min(
                  (table.getState().pagination.pageIndex + 1) *
                    table.getState().pagination.pageSize,
                  data.length
                )}
              </span>
              <span className='text-xs text-gray-500 dark:text-gray-400'>
                de
              </span>
              <span className='text-xs font-semibold text-gray-900 dark:text-gray-100'>
                {data.length}
              </span>
            </div>

            {/* Selector de items por página */}
            <div className='flex items-center gap-1.5'>
              <span className='text-xs text-gray-600 dark:text-gray-400'>
                Mostrar:
              </span>
              <FormSelect
                value={table.getState().pagination.pageSize}
                onChange={e => {
                  table.setPageSize(Number(e.target.value))
                }}
                className='cursor-pointer rounded-lg border border-gray-300 bg-white px-2 py-1 text-xs font-semibold text-gray-900 transition-all hover:border-gray-400 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 dark:hover:border-gray-500 dark:focus:border-orange-400'
              >
                <option value={20}>20</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
                {data.length > 100 && (
                  <option value={data.length}>Todos ({data.length})</option>
                )}
              </FormSelect>
            </div>
          </div>

          {/* Controles de navegación modernos */}
          <div className='flex items-center gap-1.5'>
            <button
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              className='group relative rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-gray-700 shadow-sm transition-all duration-200 hover:border-gray-400 hover:bg-gradient-to-r hover:from-gray-50 hover:to-gray-100 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white dark:border-gray-600 dark:bg-gray-700 dark:text-gray-300 dark:hover:border-gray-500 dark:hover:from-gray-600 dark:hover:to-gray-700 dark:disabled:hover:bg-gray-700'
            >
              <span className='flex items-center gap-1'>
                <svg
                  className='h-3.5 w-3.5'
                  fill='none'
                  stroke='currentColor'
                  viewBox='0 0 24 24'
                >
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M15 19l-7-7 7-7'
                  />
                </svg>
                Anterior
              </span>
            </button>

            <div className='flex items-center gap-1 rounded-full border border-gray-300 bg-gradient-to-r from-gray-100 via-gray-50 to-gray-100 px-3 py-1 shadow-inner dark:border-gray-600 dark:from-gray-700 dark:via-gray-700/50 dark:to-gray-700'>
              <span className='text-xs font-bold text-gray-900 dark:text-gray-100'>
                {table.getState().pagination.pageIndex + 1}
              </span>
              <span className='text-xs text-gray-400 dark:text-gray-500'>
                /
              </span>
              <span className='text-xs font-semibold text-gray-600 dark:text-gray-400'>
                {table.getPageCount()}
              </span>
            </div>

            <button
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              className='group relative rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-gray-700 shadow-sm transition-all duration-200 hover:border-gray-400 hover:bg-gradient-to-r hover:from-gray-50 hover:to-gray-100 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white dark:border-gray-600 dark:bg-gray-700 dark:text-gray-300 dark:hover:border-gray-500 dark:hover:from-gray-600 dark:hover:to-gray-700 dark:disabled:hover:bg-gray-700'
            >
              <span className='flex items-center gap-1'>
                Siguiente
                <svg
                  className='h-3.5 w-3.5'
                  fill='none'
                  stroke='currentColor'
                  viewBox='0 0 24 24'
                >
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M9 5l7 7-7 7'
                  />
                </svg>
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

/** Pie de la variante 'marca': rango, filas por página y navegación */
function PieMarca({
  desde,
  hasta,
  total,
  porPagina,
  onPorPagina,
  onAnterior,
  onSiguiente,
}: {
  desde: number
  hasta: number
  total: number
  porPagina: number
  onPorPagina: (n: number) => void
  onAnterior?: () => void
  onSiguiente?: () => void
}) {
  const boton =
    'inline-flex h-10 items-center gap-1 rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-800 transition-colors hover:border-zinc-900 hover:bg-zinc-900 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c62828] disabled:pointer-events-none disabled:opacity-40 dark:border-slate-600 dark:text-slate-100 dark:hover:border-white dark:hover:bg-white dark:hover:text-zinc-900'
  return (
    <div className='flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-6 py-3 text-sm text-slate-600 dark:border-slate-700/60 dark:text-slate-300'>
      <div className='flex items-center gap-4'>
        <span className='tabular-nums'>
          <span className='font-semibold text-slate-900 dark:text-white'>
            {desde}-{hasta}
          </span>{' '}
          de {total}
        </span>
        <label className='flex items-center gap-2'>
          Mostrar
          <FormSelect
            value={porPagina}
            onChange={e => onPorPagina(Number(e.target.value))}
            className='h-9 cursor-pointer rounded-lg border border-slate-300 bg-white px-2 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#c62828] dark:border-slate-600 dark:bg-slate-800 dark:text-white'
          >
            <option value={20}>20</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
            {total > 100 && <option value={total}>Todos ({total})</option>}
          </FormSelect>
        </label>
      </div>
      <div className='flex gap-2'>
        <button
          type='button'
          onClick={onAnterior}
          disabled={!onAnterior}
          className={boton}
        >
          <ChevronLeft className='h-4 w-4' />
          Anterior
        </button>
        <button
          type='button'
          onClick={onSiguiente}
          disabled={!onSiguiente}
          className={boton}
        >
          Siguiente
          <ChevronRight className='h-4 w-4' />
        </button>
      </div>
    </div>
  )
}
