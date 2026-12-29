'use client'

/**
 * Estado vacío de Intereses: panel rojo con lo principal y el botón, y al
 * lado la lista con sus íconos.
 * - Con vivienda: su casa y el acceso a la negociación. Regla de negocio: una
 *   vivienda por cliente, así que no se registran intereses nuevos.
 * - Sin vivienda: qué se puede hacer y el botón para registrar el primero.
 */

import type { ReactNode } from 'react'

import {
  ArrowRight,
  Building2,
  CircleDollarSign,
  Clock,
  Heart,
  Home,
  Info,
  Plus,
  Star,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react'

import { MonogramaRyR } from '@/components/marca/MonogramaRyR'
import {
  FichaIcono,
  SUPERFICIE,
  TITULO_TARJETA,
  type Tono,
} from '@/shared/components/detalle'
import { formatCOP } from '@/shared/components/list-page'
import { cn } from '@/shared/utils/helpers'

export interface ViviendaCliente {
  codigo: string
  proyecto?: string
  valor?: number
  pagada: boolean
}

interface InteresesVacioProps {
  vivienda: ViviendaCliente | null
  onRegistrar?: () => void
  onVerNegociacion?: () => void
}

interface Item {
  icon: LucideIcon
  tono: Tono
  titulo: string
  detalle: string
  relleno?: boolean
}

function Panel({
  emblema,
  titulo,
  descripcion,
  boton,
  listaTitulo,
  items,
  nota,
}: {
  emblema: ReactNode
  titulo: string
  descripcion: string
  boton?: { label: string; icon: LucideIcon; onClick: () => void }
  listaTitulo: string
  items: Item[]
  nota: string
}) {
  const BotonIcono = boton?.icon
  return (
    <section
      className={cn(
        SUPERFICIE,
        'grid overflow-hidden lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]'
      )}
    >
      <div className='relative isolate overflow-hidden bg-gradient-to-br from-[#d42f2f] via-[#c62828] to-[#8e1620] p-5 pb-12 text-white [clip-path:polygon(0_0,100%_0,100%_calc(100%_-_2rem),0_100%)] sm:p-6 sm:pb-14 lg:pb-6 lg:pr-20 lg:[clip-path:polygon(0_0,100%_0,calc(100%_-_3rem)_100%,0_100%)]'>
        <MonogramaRyR className='absolute -right-4 -top-8 -z-10 h-[140%] text-[#7d0f18]/35' />
        {emblema}
        <h2 className='mt-4 font-[family-name:var(--font-jakarta)] text-lg font-bold leading-tight tracking-tight'>
          {titulo}
        </h2>
        <p className='mt-1.5 max-w-[52ch] text-sm leading-relaxed'>
          {descripcion}
        </p>
        {boton && BotonIcono ? (
          <button
            type='button'
            onClick={boton.onClick}
            className='mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg bg-white px-4 text-sm font-semibold text-[#a81f22] transition-colors hover:bg-zinc-900 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#c62828]'
          >
            <BotonIcono className='h-4 w-4' />
            {boton.label}
          </button>
        ) : null}
      </div>

      <div className='flex flex-col p-5 sm:p-6 lg:pl-3'>
        <h3 className={TITULO_TARJETA}>{listaTitulo}</h3>
        <ul className='mt-1 divide-y divide-slate-200 dark:divide-slate-700/60'>
          {items.map(it => (
            <li key={it.titulo} className='flex items-center gap-3 py-2.5'>
              <FichaIcono
                icon={it.icon}
                tono={it.tono}
                className={it.relleno ? '[&>svg]:fill-current' : undefined}
              />
              <div className='min-w-0'>
                <p className='break-words text-sm font-semibold tabular-nums text-slate-900 dark:text-white'>
                  {it.titulo}
                </p>
                <p className='text-[13px] text-slate-600 dark:text-slate-300'>
                  {it.detalle}
                </p>
              </div>
            </li>
          ))}
        </ul>
        <p className='mt-auto flex items-start gap-2 pt-3 text-[13px] leading-relaxed text-slate-600 dark:text-slate-400'>
          <Info className='mt-0.5 h-4 w-4 flex-shrink-0 text-[#c62828] dark:text-red-400' />
          {nota}
        </p>
      </div>
    </section>
  )
}

export function InteresesVacio({
  vivienda,
  onRegistrar,
  onVerNegociacion,
}: InteresesVacioProps) {
  if (vivienda) {
    const items: Item[] = []
    if (vivienda.proyecto) {
      items.push({
        icon: Building2,
        tono: 'azul',
        titulo: vivienda.proyecto,
        detalle: `Casa ${vivienda.codigo}, asignada en su negociación`,
      })
    }
    if (vivienda.valor) {
      items.push({
        icon: CircleDollarSign,
        tono: 'verde',
        titulo: formatCOP(vivienda.valor),
        detalle: 'Valor total de la vivienda',
      })
    }
    items.push(
      vivienda.pagada
        ? {
            icon: Star,
            tono: 'ambar',
            relleno: true,
            titulo: 'Propietario',
            detalle: 'Pagó el 100% de la vivienda',
          }
        : {
            icon: Clock,
            tono: 'naranja',
            titulo: 'Negociación en curso',
            detalle: 'Aún tiene saldo pendiente por pagar',
          }
    )

    return (
      <Panel
        emblema={
          <span
            aria-hidden
            className='flex h-14 w-16 items-end justify-center bg-zinc-900 pb-2 font-[family-name:var(--font-jakarta)] text-base font-bold tracking-tight [clip-path:polygon(50%_0,100%_42%,100%_100%,0_100%,0_42%)]'
          >
            {vivienda.codigo}
          </span>
        }
        titulo='Este cliente ya tiene su vivienda'
        descripcion='Los intereses se registran para hacer seguimiento antes de asignar una casa. El plan de pagos, las fuentes y los abonos están en Negociación.'
        boton={
          onVerNegociacion
            ? {
                label: 'Ver negociación',
                icon: ArrowRight,
                onClick: onVerNegociacion,
              }
            : undefined
        }
        listaTitulo='Su vivienda'
        items={items}
        nota='Cada cliente tiene una sola vivienda, por eso no se registran intereses nuevos.'
      />
    )
  }

  return (
    <Panel
      emblema={
        <span
          aria-hidden
          className='flex h-10 w-10 items-center justify-center rounded-lg bg-white text-[#c62828]'
        >
          <Heart className='h-5 w-5 fill-current' />
        </span>
      }
      titulo='Sin intereses registrados'
      descripcion='Registra qué proyecto o casa le interesa al cliente, cómo llegó el contacto y tus observaciones para empezar el seguimiento.'
      boton={
        onRegistrar
          ? { label: 'Registrar interés', icon: Plus, onClick: onRegistrar }
          : undefined
      }
      listaTitulo='¿Qué puedes hacer?'
      items={[
        {
          icon: Home,
          tono: 'naranja',
          titulo: 'Vincularlo con proyectos o viviendas',
          detalle: 'Guarda las casas que le interesan',
        },
        {
          icon: Building2,
          tono: 'azul',
          titulo: 'Hacer seguimiento comercial',
          detalle: 'Mira el origen y el estado de cada interés',
        },
        {
          icon: TrendingUp,
          tono: 'verde',
          titulo: 'Medir la conversión',
          detalle: 'Cuántos intereses terminan en negociación',
        },
      ]}
      nota='El seguimiento va desde el primer contacto hasta la asignación de la vivienda.'
    />
  )
}
