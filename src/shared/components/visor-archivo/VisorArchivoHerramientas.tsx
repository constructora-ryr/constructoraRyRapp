'use client'

/** Controles del visor: flechas laterales y barra flotante de herramientas */

import type { ReactNode } from 'react'

import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Maximize2,
  RotateCw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'

import { Tooltip } from '@/shared/components/ui/Tooltip'
import { cn } from '@/shared/utils/helpers'

import { ZOOM_MAX, ZOOM_MIN, type useVistaImagen } from './useVistaImagen'
import type { VisorNavegacion } from './VisorArchivoModal'

const FLOTANTE =
  'border border-slate-200 bg-white text-slate-700 shadow-lg shadow-slate-900/10 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
const FOCO =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c62828] dark:focus-visible:ring-red-400'

function BotonHerramienta({
  label,
  onClick,
  disabled,
  className,
  children,
}: {
  label: string
  onClick: () => void
  disabled?: boolean
  className?: string
  children: ReactNode
}) {
  return (
    <Tooltip content={label} side='top' delayDuration={150}>
      <button
        type='button'
        onClick={onClick}
        disabled={disabled}
        aria-label={label}
        className={cn(
          'flex h-10 w-10 items-center justify-center rounded-lg transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent dark:hover:bg-slate-700 dark:hover:text-white',
          FOCO,
          className
        )}
      >
        {children}
      </button>
    </Tooltip>
  )
}

const Separador = ({ className }: { className?: string }) => (
  <span
    aria-hidden
    className={cn('mx-1 h-5 w-px bg-slate-200 dark:bg-slate-600', className)}
  />
)

/** Anterior / siguiente a los lados del archivo; en celular van en la barra */
export function FlechasLaterales({
  navegacion,
}: {
  navegacion: VisorNavegacion
}) {
  const nombre = navegacion.nombre ?? 'Elemento'
  const flechas = [
    {
      label: `${nombre} anterior (←)`,
      accion: navegacion.onAnterior,
      icono: <ChevronLeft className='h-5 w-5' />,
      lado: 'left-4',
    },
    {
      label: `${nombre} siguiente (→)`,
      accion: navegacion.onSiguiente,
      icono: <ChevronRight className='h-5 w-5' />,
      lado: 'right-4',
    },
  ]
  return (
    <>
      {flechas.map(f => (
        <button
          key={f.lado}
          type='button'
          onClick={f.accion}
          disabled={!f.accion}
          aria-label={f.label}
          title={f.label}
          className={cn(
            'absolute top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full transition-colors hover:border-zinc-900 hover:bg-zinc-900 hover:text-white disabled:pointer-events-none disabled:opacity-40 dark:hover:border-white dark:hover:bg-white dark:hover:text-zinc-900 md:flex',
            FLOTANTE,
            FOCO,
            f.lado
          )}
        >
          {f.icono}
        </button>
      ))}
    </>
  )
}

interface VisorArchivoHerramientasProps {
  /** Anterior/siguiente (se muestra aunque el archivo no cargue) */
  navegacion?: VisorNavegacion
  /** Mostrar las herramientas del archivo (no si hay error o no hay archivo) */
  herramientas: boolean
  /** Zoom y giro; sin ellos solo queda "Abrir en pestaña nueva" */
  vista?: ReturnType<typeof useVistaImagen>
  /** El archivo terminó de cargar (habilita los controles) */
  lista?: boolean
  /** Página actual de un PDF de varias páginas */
  pagina?: { actual: number; total: number }
  onAbrirEnPestana: () => void
}

export function VisorArchivoHerramientas({
  navegacion,
  herramientas,
  vista,
  lista = false,
  pagina,
  onAbrirEnPestana,
}: VisorArchivoHerramientasProps) {
  const conNavegacion = !!navegacion && navegacion.total > 1
  if (!conNavegacion && !herramientas) return null
  const nombre = navegacion?.nombre ?? 'Elemento'

  return (
    <div className='pointer-events-none absolute inset-x-2 bottom-4 z-10 flex flex-col items-center gap-2'>
      {pagina && pagina.total > 1 ? (
        <p className='rounded-full bg-zinc-900/85 px-3 py-1 text-xs font-semibold tabular-nums text-white'>
          Página {pagina.actual} de {pagina.total}
        </p>
      ) : null}
      <div
        className={cn(
          'pointer-events-auto flex items-center whitespace-nowrap rounded-xl p-1',
          FLOTANTE
        )}
      >
        {conNavegacion ? (
          <>
            <BotonHerramienta
              label={`${nombre} anterior`}
              onClick={() => navegacion.onAnterior?.()}
              disabled={!navegacion.onAnterior}
              className='md:hidden'
            >
              <ChevronLeft className='h-5 w-5' />
            </BotonHerramienta>
            <span className='px-1 text-center text-[13px] font-semibold tabular-nums text-slate-900 dark:text-white md:px-3'>
              <span className='hidden md:inline'>{nombre} </span>
              {navegacion.actual}
              <span className='font-normal text-slate-600 dark:text-slate-400'>
                <span className='md:hidden'>/</span>
                <span className='hidden md:inline'> de </span>
                {navegacion.total}
              </span>
            </span>
            <BotonHerramienta
              label={`${nombre} siguiente`}
              onClick={() => navegacion.onSiguiente?.()}
              disabled={!navegacion.onSiguiente}
              className='md:hidden'
            >
              <ChevronRight className='h-5 w-5' />
            </BotonHerramienta>
            {herramientas ? <Separador /> : null}
          </>
        ) : null}
        {herramientas && vista ? (
          <>
            <BotonHerramienta
              label='Alejar'
              onClick={vista.alejar}
              disabled={!lista || vista.zoom <= ZOOM_MIN}
            >
              <ZoomOut className='h-[18px] w-[18px]' />
            </BotonHerramienta>
            <span className='hidden w-12 text-center text-[13px] font-semibold tabular-nums sm:inline'>
              {Math.round(vista.zoom * 100)}%
            </span>
            <BotonHerramienta
              label='Acercar'
              onClick={vista.acercar}
              disabled={!lista || vista.zoom >= ZOOM_MAX}
            >
              <ZoomIn className='h-[18px] w-[18px]' />
            </BotonHerramienta>
            <Separador className='hidden sm:block' />
            <BotonHerramienta
              label='Volver al tamaño inicial'
              onClick={vista.ajustar}
              disabled={!lista}
              className='hidden sm:flex'
            >
              <Maximize2 className='h-[18px] w-[18px]' />
            </BotonHerramienta>
            <BotonHerramienta
              label='Girar'
              onClick={vista.rotar}
              disabled={!lista}
            >
              <RotateCw className='h-[18px] w-[18px]' />
            </BotonHerramienta>
          </>
        ) : null}
        {herramientas ? (
          <BotonHerramienta
            label='Abrir en pestaña nueva'
            onClick={onAbrirEnPestana}
          >
            <ExternalLink className='h-[18px] w-[18px]' />
          </BotonHerramienta>
        ) : null}
      </div>
    </div>
  )
}
