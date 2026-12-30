'use client'

/**
 * En qué va la negociación: firma de la promesa, firma de la escritura y pago
 * completo, con su fecha (editable) o lo que falta. Debajo no se repite nada
 * del encabezado del cliente.
 */

import type { ReactNode } from 'react'

import {
  ArrowRightLeft,
  Check,
  CheckCircle2,
  Clock,
  FileSignature,
  FileX,
  Flag,
  MoreHorizontal,
  PauseCircle,
  Stamp,
  Wallet,
  X,
  type LucideIcon,
} from 'lucide-react'

import {
  formatDateForDisplay,
  getTodayDateString,
} from '@/lib/utils/date.utils'
import type { EstadoEscritura } from '@/modules/viviendas/utils/escritura'
import { CabeceraTarjeta, SUPERFICIE } from '@/shared/components/detalle'
import { BotonSecundario, InsigniaEstado } from '@/shared/components/list-page'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu'
import { cn } from '@/shared/utils/helpers'

import { CampoEditable } from './CampoEditable'

const ESTADO_NEG: Record<
  string,
  { label: string; icon: LucideIcon; gradient: string; badge: string }
> = {
  Activa: {
    label: 'Activa',
    icon: Clock,
    gradient: 'from-emerald-500 to-emerald-600',
    badge:
      'bg-emerald-50 text-emerald-800 ring-emerald-600/25 dark:bg-emerald-500/10 dark:text-emerald-200',
  },
  Suspendida: {
    label: 'Suspendida',
    icon: PauseCircle,
    gradient: 'from-amber-500 to-amber-600',
    badge:
      'bg-amber-50 text-amber-800 ring-amber-600/25 dark:bg-amber-500/10 dark:text-amber-200',
  },
  'Cerrada por Traslado': {
    label: 'Cerrada por traslado',
    icon: ArrowRightLeft,
    gradient: 'from-slate-500 to-slate-600',
    badge:
      'bg-slate-100 text-slate-700 ring-slate-500/25 dark:bg-slate-500/10 dark:text-slate-200',
  },
}

export interface EtapasNegociacionCardProps {
  estado: string
  /** Solo si el encabezado no la muestra (negociación cerrada por traslado) */
  vivienda?: string
  fechaPromesa: string | null
  /** null = no aplica (negociación cerrada: la casa puede ser de otro) */
  escritura: { estado: EstadoEscritura; fecha: string | null } | null
  pagoCompleto: { hecho: boolean; fecha: string | null }
  /** Permisos */
  puedeEditarPromesa: boolean
  puedeEditarFechaEscritura: boolean
  /** Acciones (undefined = no se muestran) */
  onGuardarFechaPromesa: (fecha: string) => Promise<void>
  onGuardarFechaEscritura: (fecha: string) => Promise<void>
  onEscriturar?: () => void
  /** Por confirmar: responder que todavía no se firma */
  onSinEscriturar?: () => void
  onTrasladar?: () => void
  onRenunciar?: () => void
}

export function EtapasNegociacionCard(p: EtapasNegociacionCardProps) {
  const insignia = ESTADO_NEG[p.estado] ?? {
    ...ESTADO_NEG.Activa,
    label: p.estado,
    icon: CheckCircle2,
  }

  const porConfirmar = p.escritura?.estado === 'por_confirmar'

  return (
    <section className={cn(SUPERFICIE, 'overflow-hidden')}>
      <CabeceraTarjeta
        icon={Flag}
        titulo={
          <span className='inline-flex flex-wrap items-center gap-x-3 gap-y-1'>
            Etapas de la negociación
            {/* Pagada: ya lo dicen el encabezado y la última etapa */}
            {p.estado === 'Completada' ? null : (
              <InsigniaEstado {...insignia} />
            )}
          </span>
        }
        descripcion={p.vivienda}
        accion={
          p.onTrasladar || p.onRenunciar ? (
            <div className='flex flex-wrap items-center gap-2'>
              {p.onTrasladar ? (
                <BotonSecundario icon={ArrowRightLeft} onClick={p.onTrasladar}>
                  Trasladar vivienda
                </BotonSecundario>
              ) : null}
              {p.onRenunciar ? (
                <MasAcciones onRenunciar={p.onRenunciar} />
              ) : null}
            </div>
          ) : undefined
        }
      />

      <ol className='flex flex-col px-4 py-4 sm:px-5 md:flex-row md:py-5'>
        <Etapa
          icon={FileSignature}
          titulo='Firma de la promesa'
          hecha={!!p.fechaPromesa}
        >
          {p.fechaPromesa ? (
            <CampoEditable
              editable={p.puedeEditarPromesa}
              tipo='date'
              valorInicial={p.fechaPromesa.substring(0, 10)}
              ariaLabel='Fecha de firma de la promesa de compraventa'
              onGuardar={v => p.onGuardarFechaPromesa(String(v))}
            >
              <Fecha valor={p.fechaPromesa} />
            </CampoEditable>
          ) : (
            <Pendiente>Sin registrar</Pendiente>
          )}
        </Etapa>

        {p.escritura ? (
          <Etapa
            icon={Stamp}
            titulo='Firma de la escritura'
            hecha={p.escritura.estado === 'firmada'}
          >
            {p.escritura.estado === 'firmada' ? (
              <CampoEditable
                editable={p.puedeEditarFechaEscritura}
                tipo='date'
                valorInicial={p.escritura.fecha?.substring(0, 10) ?? ''}
                max={getTodayDateString()}
                ariaLabel='Fecha de firma de la escritura'
                onGuardar={v => p.onGuardarFechaEscritura(String(v))}
              >
                {p.escritura.fecha ? (
                  <Fecha valor={p.escritura.fecha} />
                ) : (
                  <>
                    Firmada
                    <Pendiente>, fecha sin registrar</Pendiente>
                  </>
                )}
              </CampoEditable>
            ) : (
              <>
                <Pendiente>
                  {porConfirmar ? 'Por confirmar: ¿ya se firmó?' : 'Pendiente'}
                </Pendiente>
                {p.onEscriturar ? (
                  <span className='mt-2 flex flex-wrap gap-2'>
                    <BotonSecundario icon={Stamp} onClick={p.onEscriturar}>
                      {porConfirmar ? 'Sí, ya se firmó' : 'Marcar escriturada'}
                    </BotonSecundario>
                    {porConfirmar && p.onSinEscriturar ? (
                      <BotonSecundario icon={X} onClick={p.onSinEscriturar}>
                        Todavía no
                      </BotonSecundario>
                    ) : null}
                  </span>
                ) : null}
              </>
            )}
          </Etapa>
        ) : null}

        <Etapa
          icon={Wallet}
          titulo='Pago completo'
          hecha={p.pagoCompleto.hecho}
          ultima
        >
          {p.pagoCompleto.hecho ? (
            p.pagoCompleto.fecha ? (
              <Fecha valor={p.pagoCompleto.fecha} />
            ) : (
              'Pagada'
            )
          ) : (
            <Pendiente>Pendiente</Pendiente>
          )}
        </Etapa>
      </ol>
    </section>
  )
}

const Fecha = ({ valor }: { valor: string }) => (
  <>{formatDateForDisplay(valor, { day: 'numeric' })}</>
)

const Pendiente = ({ children }: { children: ReactNode }) => (
  <span className='font-normal text-slate-600 dark:text-slate-400'>
    {children}
  </span>
)

/** Punto con su línea hacia la etapa siguiente: vertical en celular */
function Etapa({
  icon: Icono,
  titulo,
  hecha,
  ultima = false,
  children,
}: {
  icon: LucideIcon
  titulo: string
  hecha: boolean
  ultima?: boolean
  children: ReactNode
}) {
  return (
    <li
      className={cn(
        'flex min-w-0 gap-3 md:flex-1 md:flex-col md:gap-2.5',
        !ultima && 'pb-5 md:pb-0'
      )}
    >
      <div className='relative flex flex-shrink-0 flex-col items-center md:flex-row'>
        <span
          aria-hidden
          className={cn(
            'flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full',
            hecha
              ? 'bg-emerald-600 text-white dark:bg-emerald-500 dark:text-slate-900'
              : 'border-2 border-dashed border-slate-300 text-slate-500 dark:border-slate-600 dark:text-slate-400'
          )}
        >
          {hecha ? (
            <Check className='h-4 w-4' strokeWidth={3} />
          ) : (
            <Icono className='h-4 w-4' />
          )}
        </span>
        {ultima ? null : (
          <span
            aria-hidden
            className={cn(
              'absolute -bottom-3.5 top-9 w-0.5 rounded-full md:static md:mx-3 md:h-0.5 md:w-auto md:flex-1',
              hecha
                ? 'bg-emerald-600 dark:bg-emerald-500'
                : 'bg-slate-200 dark:bg-slate-700'
            )}
          />
        )}
      </div>
      <div className='min-w-0'>
        <p className='text-[13px] leading-snug text-slate-600 dark:text-slate-400'>
          {titulo}
          <span className='sr-only'>{hecha ? ', hecha' : ', pendiente'}</span>
        </p>
        <div className='text-[15px] font-semibold leading-snug text-slate-900 dark:text-white'>
          {children}
        </div>
      </div>
    </li>
  )
}

function MasAcciones({ onRenunciar }: { onRenunciar: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type='button'
          aria-label='Más acciones'
          className='flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 data-[state=open]:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:data-[state=open]:bg-slate-700'
        >
          <MoreHorizontal className='h-4 w-4' />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-52'>
        <DropdownMenuItem
          onClick={onRenunciar}
          className='text-red-600 focus:text-red-700 dark:text-red-400'
        >
          <FileX className='mr-2 h-4 w-4' />
          Registrar renuncia
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
