'use client'

/**
 * Encabezado del historial: resumen (total, desde cuándo, semana/mes,
 * críticos), búsqueda, agregar nota, ver ocultos (admins) y categorías con
 * su contador. Las categorías sin eventos no se muestran.
 */

import {
  AlertTriangle,
  DollarSign,
  Eye,
  EyeOff,
  FileText,
  Handshake,
  Heart,
  History,
  Layers,
  LogOut,
  NotebookPen,
  Search,
  UserPen,
  X,
  type LucideIcon,
  FlaskConical,
} from 'lucide-react'

import type { ResumenHistorial } from '@/modules/clientes/utils/historial-timeline.utils'
import {
  CabeceraTarjeta,
  ficha,
  SUPERFICIE,
  type Tono,
} from '@/shared/components/detalle'
import { BotonPrincipal } from '@/shared/components/list-page'
import { cn } from '@/shared/utils/helpers'

const CATEGORIAS: {
  id: string
  label: string
  icon: LucideIcon
  tono: Tono
}[] = [
  { id: 'todos', label: 'Todos', icon: Layers, tono: 'marca' },
  { id: 'clientes', label: 'Cliente', icon: UserPen, tono: 'cian' },
  {
    id: 'negociaciones',
    label: 'Negociación',
    icon: Handshake,
    tono: 'violeta',
  },
  { id: 'abonos_historial', label: 'Abonos', icon: DollarSign, tono: 'verde' },
  {
    id: 'documentos_cliente',
    label: 'Documentos',
    icon: FileText,
    tono: 'azul',
  },
  { id: 'intereses', label: 'Intereses', icon: Heart, tono: 'rosa' },
  { id: 'renuncias', label: 'Renuncias', icon: LogOut, tono: 'naranja' },
  { id: 'notas', label: 'Notas', icon: NotebookPen, tono: 'ambar' },
]

interface HistorialFiltrosProps {
  resumen: ResumenHistorial
  /** Fecha del primer evento ya formateada */
  desde: string | null
  conteoPorCategoria: Record<string, number>
  busqueda: string
  onBusquedaChange: (valor: string) => void
  categoriaActiva: string
  onCategoriaChange: (categoria: string) => void
  onAgregarNota?: () => void
  /** Solo admins */
  mostrarOcultos?: boolean
  onToggleOcultos?: () => void
  /** Solo admins: vista previa del historial leído desde `auditoria` */
  vistaNueva?: boolean
  onToggleVistaNueva?: () => void
}

export function HistorialFiltros({
  resumen,
  desde,
  conteoPorCategoria,
  busqueda,
  onBusquedaChange,
  categoriaActiva,
  onCategoriaChange,
  onAgregarNota,
  mostrarOcultos,
  onToggleOcultos,
  vistaNueva,
  onToggleVistaNueva,
}: HistorialFiltrosProps) {
  const categorias = CATEGORIAS.filter(
    c => c.id === 'todos' || (conteoPorCategoria[c.id] ?? 0) > 0
  )

  return (
    <div className={cn(SUPERFICIE, 'overflow-hidden')}>
      {/* Resumen + agregar nota */}
      <CabeceraTarjeta
        icon={History}
        titulo={
          <>
            {resumen.total} {resumen.total === 1 ? 'evento' : 'eventos'}
            {desde ? ` desde el ${desde}` : ''}
          </>
        }
        descripcion={
          <span className='flex flex-wrap gap-x-4 tabular-nums'>
            <span>{resumen.estaSemana} esta semana</span>
            <span>{resumen.esteMes} este mes</span>
            {resumen.criticos > 0 ? (
              <span className='inline-flex items-center gap-1.5 font-semibold text-[#c62828] dark:text-red-400'>
                <AlertTriangle className='h-4 w-4' />
                {resumen.criticos}{' '}
                {resumen.criticos === 1 ? 'crítico' : 'críticos'}
              </span>
            ) : null}
          </span>
        }
        accion={
          onAgregarNota ? (
            <BotonPrincipal
              variante='marca'
              icon={NotebookPen}
              onClick={onAgregarNota}
            >
              Agregar nota
            </BotonPrincipal>
          ) : null
        }
      />

      <div className='space-y-3 px-4 py-3.5 sm:px-5'>
        {/* Búsqueda + ocultos */}
        <div className='flex gap-2'>
          <div className='relative flex-1'>
            <label htmlFor='historial-busqueda' className='sr-only'>
              Buscar en el historial
            </label>
            <Search className='pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400' />
            <input
              id='historial-busqueda'
              type='search'
              value={busqueda}
              onChange={e => onBusquedaChange(e.target.value)}
              placeholder='Buscar por evento, descripción o persona…'
              className='h-10 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-10 text-sm text-slate-900 placeholder:text-slate-500 focus:border-[#c62828] focus:outline-none focus:ring-2 focus:ring-[#c62828]/20 dark:border-slate-700 dark:bg-slate-900/60 dark:text-white'
            />
            {busqueda ? (
              <button
                type='button'
                onClick={() => onBusquedaChange('')}
                aria-label='Limpiar búsqueda'
                className='absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-700'
              >
                <X className='h-4 w-4' />
              </button>
            ) : null}
          </div>
          {onToggleOcultos ? (
            <button
              type='button'
              onClick={onToggleOcultos}
              aria-pressed={mostrarOcultos}
              title='Eventos ocultados por un administrador'
              className={cn(
                'inline-flex h-10 flex-shrink-0 items-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition-colors',
                mostrarOcultos
                  ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-600/50 dark:bg-amber-500/10 dark:text-amber-300'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-300'
              )}
            >
              {mostrarOcultos ? (
                <Eye className='h-4 w-4' />
              ) : (
                <EyeOff className='h-4 w-4' />
              )}
              <span className='hidden sm:inline'>
                {mostrarOcultos ? 'Viendo ocultos' : 'Ver ocultos'}
              </span>
            </button>
          ) : null}
          {onToggleVistaNueva ? (
            <button
              type='button'
              onClick={onToggleVistaNueva}
              aria-pressed={vistaNueva}
              title='Ver el historial leído desde la nueva auditoría, para compararlo'
              className={cn(
                'inline-flex h-10 flex-shrink-0 items-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition-colors',
                vistaNueva
                  ? 'border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-900'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-300'
              )}
            >
              <FlaskConical className='h-4 w-4' />
              <span className='hidden sm:inline'>Historial nuevo</span>
            </button>
          ) : null}
        </div>

        {vistaNueva ? (
          <p className='flex items-start gap-2 rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-700 dark:bg-slate-700/50 dark:text-slate-200'>
            <FlaskConical className='mt-0.5 h-3.5 w-3.5 flex-shrink-0' />
            Vista de prueba: el historial se lee de la nueva auditoría.
            Compáralo con la vista normal; aquí no se pueden ocultar eventos.
          </p>
        ) : null}

        {/* Categorías con contador (deslizable en móvil) */}
        <div className='-mx-4 flex gap-1.5 overflow-x-auto px-4 [scrollbar-width:none] sm:-mx-5 sm:px-5'>
          {categorias.map(({ id, label, icon: Icon, tono }) => {
            const activa = categoriaActiva === id
            return (
              <button
                key={id}
                type='button'
                onClick={() => onCategoriaChange(id)}
                aria-pressed={activa}
                className={cn(
                  'inline-flex h-10 flex-shrink-0 items-center gap-2 rounded-lg pl-1.5 pr-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#c62828]',
                  activa
                    ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700'
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    'flex h-6 w-6 items-center justify-center rounded-md',
                    activa ? 'bg-[#c62828] text-white' : ficha(tono)
                  )}
                >
                  <Icon className='h-3.5 w-3.5' />
                </span>
                {label}
                <span
                  className={cn(
                    'font-medium tabular-nums',
                    activa ? 'opacity-70' : 'text-slate-500 dark:text-slate-400'
                  )}
                >
                  {conteoPorCategoria[id] ?? 0}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
