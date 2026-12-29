/**
 * AbonosTabla - Listado global de recibos de pago
 * ✅ COMPONENTE PRESENTACIONAL PURO
 * ✅ DataTable variant='marca', como Clientes, Viviendas y Proyectos
 *
 * Mandan quién pagó y cuánto; lo demás va en gris y el color queda solo en
 * la ficha de la fuente.
 *
 * Columnas: Fecha · Cliente (casa, proyecto y cédula) · Fuente (entidad y
 * método) · Recibo (con fecha de registro) · Monto (con estado) · Acciones
 *
 * En móvil y tablet (< lg) la misma información se muestra como tarjetas apiladas.
 */

'use client'

import { Fragment } from 'react'

import { type ColumnDef, type SortingState } from '@tanstack/react-table'
import { Ban, Home, MoreHorizontal, Pencil } from 'lucide-react'

import { formatDateCompact } from '@/lib/utils/date.utils'
import { formatNombreCompleto, toTitleCase } from '@/lib/utils/string.utils'
import {
  estadoVisibleAbono,
  type AbonoConInfo,
  type EstadisticasAbonos,
} from '@/modules/abonos/hooks/useAbonosList'
import type { MetodoPago } from '@/modules/abonos/types'
import type { AbonoParaEditar } from '@/modules/abonos/types/editar-abono.types'
import { formatearNumeroRecibo } from '@/modules/abonos/utils/formato-recibo'
import { ficha } from '@/shared/components/detalle'
import {
  formatCOP,
  InsigniaEstado,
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
import { ABONO_ESTADO_BADGE } from '@/shared/config/estados.colors'
import { cn } from '@/shared/utils/helpers'

import { fuenteVisual } from './fuente-visual'

interface AbonosTablaProps {
  abonos: AbonoConInfo[]
  canEdit: boolean
  canAnular: boolean
  onAbonoClick: (abono: AbonoConInfo) => void
  onEditar: (abono: AbonoParaEditar) => void
  onAnular: (abono: AbonoConInfo) => void
  /** Totales por mes para los separadores (de todo lo filtrado, no solo la página) */
  porMes: EstadisticasAbonos['porMes']
}

// ── Estilos del módulo ───────────────────────────────────────────────────────
const styles = {
  principal:
    'block text-sm font-semibold leading-snug text-slate-900 dark:text-white',
  dato: 'block text-sm font-medium leading-snug text-slate-800 dark:text-slate-200',
  secundario: 'block text-xs tabular-nums text-slate-600 dark:text-slate-400',
  accionesTrigger:
    'flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 data-[state=open]:bg-slate-100 data-[state=open]:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-slate-200 dark:data-[state=open]:bg-slate-700',
}

// ── Helpers ──────────────────────────────────────────────────────────────────

/** "14890678" → "14.890.678" (solo si es numérico) */
const formatDocumento = (n: string | null | undefined) =>
  n && /^\d+$/.test(n) ? Number(n).toLocaleString('es-CO') : (n ?? '')

/** "RYR-2026-015" → 2026015 para ordenar por número */
const numeroRecibo = (r: string) => Number(r.replace(/\D/g, '')) || 0

const codigoVivienda = (a: AbonoConInfo) =>
  `${a.vivienda.manzana.identificador ?? ''}${a.vivienda.numero ?? ''}`

const MESES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
]

/** '2026-05' → 'Mayo 2026' */
function nombreMes(clave: string) {
  const [anio, mes] = clave.split('-')
  return `${MESES[Number(mes) - 1] ?? mes} ${anio}`
}

const claveMes = (a: AbonoConInfo) => a.fecha_abono.substring(0, 7)

function SeparadorMes({
  clave,
  porMes,
  className,
}: {
  clave: string
  porMes: EstadisticasAbonos['porMes']
  className?: string
}) {
  const g = porMes[clave]
  return (
    <div
      className={cn(
        'flex flex-wrap items-baseline gap-x-2 text-[13px] tabular-nums text-slate-600 dark:text-slate-400',
        className
      )}
    >
      <span className='text-sm font-bold text-slate-900 dark:text-white'>
        {nombreMes(clave)}
      </span>
      {g ? (
        <span>
          {g.monto > 0 ? `${formatCOP(g.monto)} en ` : ''}
          {g.recibos} recibo{g.recibos !== 1 ? 's' : ''}
        </span>
      ) : null}
    </div>
  )
}

export function aEditable(a: AbonoConInfo): AbonoParaEditar {
  return {
    id: a.id,
    negociacion_id: a.negociacion_id,
    fuente_pago_id: a.fuente_pago_id,
    fuente_tipo: a.fuente_pago.tipo,
    monto: a.monto,
    fecha_abono: a.fecha_abono,
    metodo_pago: (a.metodo_pago ?? null) as MetodoPago | null,
    numero_referencia: a.numero_referencia ?? null,
    notas: a.notas ?? null,
    comprobante_url: a.comprobante_url ?? null,
  }
}

// ── Celdas (compartidas por la tabla y las tarjetas móviles) ─────────────────
function CeldaRecibo({ a }: { a: AbonoConInfo }) {
  return (
    <span
      className='block whitespace-nowrap'
      title={
        a.registrado_por_nombre
          ? `Registrado por ${a.registrado_por_nombre}`
          : undefined
      }
    >
      <span className={cn(styles.dato, 'tabular-nums')}>
        {formatearNumeroRecibo(a.numero_recibo)}
      </span>
      <span className={styles.secundario}>
        Registrado {formatDateCompact(a.fecha_creacion)}
      </span>
    </span>
  )
}

function CeldaCliente({ a }: { a: AbonoConInfo }) {
  const codigo = codigoVivienda(a)
  return (
    <span className='flex min-w-0 items-center gap-3'>
      <PlacaCasa>
        {codigo || <Home className='h-4 w-4' aria-hidden />}
      </PlacaCasa>
      <span className='min-w-0'>
        <span className={styles.principal}>
          {formatNombreCompleto(`${a.cliente.nombres} ${a.cliente.apellidos}`)}
        </span>
        <span className={styles.secundario}>
          {a.proyecto.nombre ? `${toTitleCase(a.proyecto.nombre)} · ` : ''}
          CC{'\u00a0'}
          {formatDocumento(a.cliente.numero_documento)}
        </span>
      </span>
    </span>
  )
}

function CeldaFuente({ a }: { a: AbonoConInfo }) {
  const { icon: Icono, tono } = fuenteVisual(a.fuente_pago.tipo)
  const detalle = [a.fuente_pago.entidad, a.metodo_pago]
    .filter(Boolean)
    .join(' · ')
  return (
    <span className='flex min-w-0 items-center gap-2.5'>
      <span
        aria-hidden
        className={cn(
          'flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg',
          ficha(tono)
        )}
      >
        <Icono className='h-4 w-4' />
      </span>
      <span className='min-w-0'>
        <span className={styles.dato}>{a.fuente_pago.tipo}</span>
        {detalle ? <span className={styles.secundario}>{detalle}</span> : null}
      </span>
    </span>
  )
}

/** El estado solo se nombra cuando el recibo no es válido */
function CeldaMonto({ a }: { a: AbonoConInfo }) {
  const estado = estadoVisibleAbono(a)
  const cfg = ABONO_ESTADO_BADGE[estado]
  return (
    <span className='flex flex-shrink-0 flex-col items-end gap-1'>
      <span
        className={cn(
          'whitespace-nowrap text-sm font-bold tabular-nums',
          estado === 'Anulado'
            ? 'text-slate-500 line-through dark:text-slate-400'
            : 'text-slate-900 dark:text-white'
        )}
      >
        {formatCOP(Number(a.monto))}
      </span>
      {estado !== 'Activo' ? (
        <InsigniaEstado
          label={cfg.label}
          icon={cfg.icon}
          gradient={cfg.gradient}
          badge={cfg.badge}
        />
      ) : null}
    </span>
  )
}

interface MenuAccionesProps {
  a: AbonoConInfo
  canEdit: boolean
  canAnular: boolean
  onEditar: (abono: AbonoParaEditar) => void
  onAnular: (abono: AbonoConInfo) => void
}

function MenuAcciones({
  a,
  canEdit,
  canAnular,
  onEditar,
  onAnular,
}: MenuAccionesProps) {
  const puedeEditar = canEdit && a.estado !== 'Anulado'
  const puedeAnular =
    canAnular && a.estado !== 'Anulado' && a.negociacion.estado === 'Activa'

  // El detalle se abre con clic en la fila: el menú es solo para acciones
  if (!puedeEditar && !puedeAnular) return null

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
            aria-label={`Acciones para el recibo ${a.numero_recibo}`}
            className={styles.accionesTrigger}
          >
            <MoreHorizontal className='h-5 w-5' />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end' className='w-44'>
          {puedeEditar && (
            <DropdownMenuItem onClick={() => onEditar(aEditable(a))}>
              <Pencil className='mr-2 h-4 w-4' />
              Editar
            </DropdownMenuItem>
          )}
          {puedeAnular && (
            <>
              {puedeEditar && <DropdownMenuSeparator />}
              <DropdownMenuItem
                onClick={() => onAnular(a)}
                className='text-red-600 focus:text-red-700 dark:text-red-400'
              >
                <Ban className='mr-2 h-4 w-4' />
                Anular
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

// Por fecha de pago: así se ven los separadores por mes
const ORDEN_INICIAL: SortingState = [{ id: 'fecha', desc: true }]

// ── Componente ───────────────────────────────────────────────────────────────
export function AbonosTabla({
  abonos,
  canEdit,
  canAnular,
  onAbonoClick,
  onEditar,
  onAnular,
  porMes,
}: AbonosTablaProps) {
  const accionesProps = { canEdit, canAnular, onEditar, onAnular }

  const columns: ColumnDef<AbonoConInfo>[] = [
    {
      id: 'fecha',
      header: 'Fecha',
      size: 130,
      accessorFn: row => row.fecha_abono,
      sortDescFirst: true,
      cell: ({ row }) => (
        <span className={cn(styles.dato, 'whitespace-nowrap tabular-nums')}>
          {formatDateCompact(row.original.fecha_abono)}
        </span>
      ),
    },
    {
      id: 'cliente',
      header: 'Cliente',
      size: 320,
      accessorFn: row => `${row.cliente.nombres} ${row.cliente.apellidos}`,
      cell: ({ row }) => <CeldaCliente a={row.original} />,
    },
    {
      id: 'fuente',
      header: 'Fuente',
      size: 280,
      accessorFn: row => row.fuente_pago.tipo,
      cell: ({ row }) => <CeldaFuente a={row.original} />,
    },
    {
      id: 'recibo',
      header: 'Recibo',
      size: 180,
      accessorFn: row => numeroRecibo(row.numero_recibo),
      sortDescFirst: true,
      cell: ({ row }) => <CeldaRecibo a={row.original} />,
    },
    {
      id: 'monto',
      header: 'Monto',
      size: 160,
      accessorFn: row => Number(row.monto),
      sortDescFirst: true,
      meta: { align: 'right' },
      cell: ({ row }) => <CeldaMonto a={row.original} />,
    },
    {
      id: 'acciones',
      header: () => <span className='sr-only'>Acciones</span>,
      size: 56,
      enableSorting: false,
      meta: { align: 'right' },
      cell: ({ row }) => <MenuAcciones a={row.original} {...accionesProps} />,
    },
  ]

  // Móvil: misma vista que la tabla por defecto (fecha de pago, agrupado por mes)
  const abonosMovil = [...abonos].sort(
    (x, y) =>
      y.fecha_abono.localeCompare(x.fecha_abono) ||
      numeroRecibo(y.numero_recibo) - numeroRecibo(x.numero_recibo)
  )

  return (
    <>
      {/* Móvil y tablet: tarjetas apiladas */}
      <ul className='space-y-3 lg:hidden'>
        {abonosMovil.map((a, idx) => (
          <Fragment key={a.id}>
            {idx === 0 || claveMes(abonosMovil[idx - 1]) !== claveMes(a) ? (
              <li className={cn(idx > 0 && 'pt-3')}>
                <SeparadorMes
                  clave={claveMes(a)}
                  porMes={porMes}
                  className='px-1'
                />
              </li>
            ) : null}
            <TarjetaLista onAbrir={() => onAbonoClick(a)}>
              <div className='flex items-start justify-between gap-2'>
                <CeldaCliente a={a} />
                <MenuAcciones a={a} {...accionesProps} />
              </div>
              <div className='flex items-start justify-between gap-3'>
                <CeldaFuente a={a} />
                <CeldaMonto a={a} />
              </div>
              <p className='text-xs tabular-nums text-slate-600 dark:text-slate-400'>
                Pagado {formatDateCompact(a.fecha_abono)} ·{' '}
                {formatearNumeroRecibo(a.numero_recibo)}
              </p>
            </TarjetaLista>
          </Fragment>
        ))}
      </ul>

      {/* Escritorio: tabla */}
      <div className='hidden lg:block'>
        <DataTable
          columns={columns}
          data={abonos}
          initialSorting={ORDEN_INICIAL}
          onRowClick={onAbonoClick}
          variant='marca'
          rowGroups={{
            columnas: ['fecha'],
            clave: claveMes,
            render: clave => (
              <SeparadorMes
                clave={clave}
                porMes={porMes}
                className='bg-slate-100 px-6 py-2 dark:bg-slate-700/40'
              />
            ),
          }}
        />
      </div>
    </>
  )
}
