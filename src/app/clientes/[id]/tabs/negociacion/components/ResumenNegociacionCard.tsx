'use client'

/**
 * Condiciones de la negociación (fecha, escritura, descuento, intereses) con
 * sus acciones, junto al estado de cuenta. El total, lo abonado y el avance ya
 * van en el encabezado del cliente.
 */

import type { ReactNode } from 'react'

import {
  ArrowRightLeft,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileSignature,
  FileX,
  House,
  MoreHorizontal,
  NotebookPen,
  PauseCircle,
  Percent,
  ScrollText,
  Stamp,
  Star,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react'

import {
  formatDateForDisplay,
  getTodayDateString,
} from '@/lib/utils/date.utils'
import {
  CabeceraTarjeta,
  FilaDato,
  ListaDatos,
  SUPERFICIE,
} from '@/shared/components/detalle'
import {
  BotonSecundario,
  formatCOP,
  InsigniaEstado,
} from '@/shared/components/list-page'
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
  Completada: {
    label: 'Pagada',
    icon: Star,
    gradient: 'from-amber-400 to-orange-500',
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

export interface ResumenNegociacionCardProps {
  estado: string
  fechaInicio: string | null
  /** Cuándo terminó de pagar (solo si está completada) */
  fechaCompletada: string | null
  /** "A1, Las Américas 2" */
  vivienda: string | null
  valorVivienda: number
  totalComprometido: number
  interesesTotales: number
  descuento: number
  pctDescuento: number
  tipoDescuento: string | null
  motivoDescuento: string | null
  valorEscritura: number
  /** null = no aplica (negociación cerrada: la casa puede ser de otro) */
  escritura: { firmada: boolean; fecha: string | null } | null
  notas: string | null
  /** Permisos */
  esAdmin: boolean
  puedeEditarEscritura: boolean
  puedeEditarFechaEscritura: boolean
  /** Acciones (undefined = no se muestran) */
  onTrasladar?: () => void
  onEscriturar?: () => void
  onRenunciar?: () => void
  onGuardarFechaInicio: (fecha: string) => Promise<void>
  onGuardarEscritura: (valor: number) => Promise<void>
  onGuardarFechaEscritura: (fecha: string) => Promise<void>
  /** Estado de cuenta (lo arma la pestaña) */
  estadoDeCuenta: ReactNode
}

export function ResumenNegociacionCard(p: ResumenNegociacionCardProps) {
  const est = ESTADO_NEG[p.estado] ?? {
    ...ESTADO_NEG.Activa,
    label: p.estado,
    icon: CheckCircle2,
  }

  return (
    <section
      className={cn(
        SUPERFICIE,
        'grid overflow-hidden lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]'
      )}
    >
      <div className='flex min-w-0 flex-col'>
        <CabeceraTarjeta
          icon={FileSignature}
          titulo='Condiciones'
          accion={
            // Pagada: ya lo dicen el encabezado y "Terminó de pagar"
            p.fechaCompletada ? undefined : (
              <InsigniaEstado {...est} iconFilled={p.estado === 'Completada'} />
            )
          }
        />

        <div className='flex flex-1 flex-col px-4 py-3.5 sm:px-5'>
          <ListaDatos>
            <FilaDato icon={House} tono='naranja' label='Vivienda'>
              {p.vivienda}
            </FilaDato>
            <FilaDato
              icon={CalendarDays}
              tono='azul'
              label='Firma de la promesa'
            >
              {p.fechaInicio ? (
                <CampoEditable
                  editable={p.esAdmin}
                  tipo='date'
                  valorInicial={p.fechaInicio.substring(0, 10)}
                  ariaLabel='Fecha de firma de la promesa de compraventa'
                  onGuardar={v => p.onGuardarFechaInicio(String(v))}
                >
                  {formatDateForDisplay(p.fechaInicio)}
                </CampoEditable>
              ) : null}
            </FilaDato>

            {p.escritura ? (
              <FilaDato
                icon={Stamp}
                tono={p.escritura.firmada ? 'verde' : undefined}
                label='Firma de la escritura'
                vacio='Sin escriturar'
              >
                {p.escritura.firmada ? (
                  <CampoEditable
                    editable={p.puedeEditarFechaEscritura}
                    tipo='date'
                    valorInicial={p.escritura.fecha?.substring(0, 10) ?? ''}
                    max={getTodayDateString()}
                    ariaLabel='Fecha de firma de la escritura'
                    onGuardar={v => p.onGuardarFechaEscritura(String(v))}
                  >
                    {p.escritura.fecha ? (
                      formatDateForDisplay(p.escritura.fecha)
                    ) : (
                      <span className='font-normal text-slate-500 dark:text-slate-400'>
                        Sin fecha registrada
                      </span>
                    )}
                  </CampoEditable>
                ) : null}
              </FilaDato>
            ) : null}

            {p.valorVivienda > 0 && p.valorEscritura !== p.valorVivienda ? (
              <FilaDato
                icon={ScrollText}
                tono='violeta'
                label='Valor en escritura'
              >
                <CampoEditable
                  editable={p.puedeEditarEscritura}
                  tipo='dinero'
                  valorInicial={
                    p.valorEscritura > 0 ? String(p.valorEscritura) : ''
                  }
                  ariaLabel='Valor en escritura pública'
                  onGuardar={v => p.onGuardarEscritura(Number(v))}
                >
                  {p.valorEscritura > 0 ? (
                    formatCOP(p.valorEscritura)
                  ) : (
                    <span className='font-normal text-slate-500 dark:text-slate-400'>
                      Sin registrar
                    </span>
                  )}
                </CampoEditable>
              </FilaDato>
            ) : null}

            {p.descuento > 0 ? (
              <FilaDato icon={Percent} tono='verde' label='Descuento'>
                <span className='tabular-nums'>{formatCOP(p.descuento)}</span>
                {p.pctDescuento > 0 || p.tipoDescuento ? (
                  <span className='font-normal text-slate-600 dark:text-slate-300'>
                    {p.pctDescuento > 0 ? `, ${p.pctDescuento}% del valor` : ''}
                    {p.tipoDescuento ? ` (${p.tipoDescuento})` : ''}
                  </span>
                ) : null}
                {p.motivoDescuento ? (
                  <span className='mt-0.5 block whitespace-pre-line text-[13px] font-normal text-slate-600 dark:text-slate-300'>
                    {p.motivoDescuento}
                  </span>
                ) : null}
              </FilaDato>
            ) : (
              <FilaDato
                icon={Percent}
                label='Descuento'
                vacio='Sin descuento'
              />
            )}

            {p.fechaCompletada ? (
              <FilaDato icon={BadgeCheck} tono='verde' label='Terminó de pagar'>
                {formatDateForDisplay(p.fechaCompletada)}
              </FilaDato>
            ) : null}

            {p.interesesTotales > 0 ? (
              <FilaDato
                icon={TrendingUp}
                tono='naranja'
                label='Intereses del crédito'
              >
                <span className='tabular-nums'>
                  {formatCOP(p.interesesTotales)}
                </span>
                <span className='block text-[13px] font-normal text-slate-600 dark:text-slate-300'>
                  Con intereses, el total es {formatCOP(p.totalComprometido)}
                </span>
              </FilaDato>
            ) : null}

            {p.notas ? (
              <FilaDato icon={NotebookPen} tono='ambar' label='Notas'>
                <span className='whitespace-pre-wrap font-normal text-slate-700 dark:text-slate-200'>
                  {p.notas}
                </span>
              </FilaDato>
            ) : null}
          </ListaDatos>

          {p.onTrasladar || p.onEscriturar || p.onRenunciar ? (
            <div className='mt-auto flex flex-wrap items-center gap-2 pt-5'>
              {p.onEscriturar ? (
                <BotonSecundario icon={Stamp} onClick={p.onEscriturar}>
                  Marcar escriturada
                </BotonSecundario>
              ) : null}
              {p.onTrasladar ? (
                <BotonSecundario icon={ArrowRightLeft} onClick={p.onTrasladar}>
                  Trasladar vivienda
                </BotonSecundario>
              ) : null}
              {p.onRenunciar ? (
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
                      onClick={p.onRenunciar}
                      className='text-red-600 focus:text-red-700 dark:text-red-400'
                    >
                      <FileX className='mr-2 h-4 w-4' />
                      Registrar renuncia
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      {p.estadoDeCuenta}
    </section>
  )
}
