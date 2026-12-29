'use client'

/**
 * Plan de pagos: acciones (historial, descuento, ajuste), avisos, barra con el
 * peso de cada fuente (colores de la configuración) y un renglón por fuente.
 * Las cuotas del crédito con la constructora se despliegan al final.
 */

import type { ReactNode } from 'react'

import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  History,
  Landmark,
  Percent,
  SlidersHorizontal,
} from 'lucide-react'

import type { FuentePago } from '@/modules/clientes/services/fuentes-pago.service'
import { TarjetaDetalle, VacioDetalle } from '@/shared/components/detalle'
import {
  BotonIcono,
  BotonPrincipal,
  BotonSecundario,
  formatCOP,
} from '@/shared/components/list-page'
import { Tooltip } from '@/shared/components/ui'
import { getFuenteColorClasses } from '@/shared/constants/fuentes-pago.constants'
import { cn } from '@/shared/utils/helpers'

import { AvisoNegociacion } from './AvisoNegociacion'
import { FuentePlan, type DocsPendientesInfo } from './FuentePlan'

interface PlanDePagosCardProps {
  fuentes: FuentePago[]
  valorVivienda: number
  estaBalanceado: boolean
  /** Configuración por tipo: color e ícono */
  tiposFuentes: {
    nombre: string
    color?: string | null
    icono?: string | null
  }[]
  pendientesPorFuente: Record<string, DocsPendientesInfo | undefined>
  totalDocsPendientes: number
  totalDocsObligatoriosPendientes: number
  /** Avisos de descuadre / excedente / pagos excedentes (los arma la pestaña) */
  avisos: ReactNode
  /** Cuotas del crédito desplegado (o null) */
  cuotas: ReactNode
  cuotasExpandidas: Record<string, boolean>
  esCredito: (tipo: string) => boolean
  onToggleCuotas: (fuenteId: string) => void
  onEditarActa?: (f: FuentePago) => void
  onEditarReferencia?: (f: FuentePago) => void
  onHistorial: () => void
  onDescuento?: () => void
  tieneDescuento: boolean
  onAjustar?: () => void
  onIrADocumentos?: () => void
}

export function PlanDePagosCard(p: PlanDePagosCardProps) {
  const total = p.fuentes.reduce((s, f) => s + (f.monto_aprobado ?? 0), 0)
  const config = (tipo: string) => p.tiposFuentes.find(t => t.nombre === tipo)
  const soloLectura = !p.onDescuento && !p.onAjustar
  const nPend = p.totalDocsPendientes
  const nOblig = p.totalDocsObligatoriosPendientes

  return (
    <TarjetaDetalle
      icon={Landmark}
      tono='azul'
      titulo='Plan de pagos'
      descripcion={
        total > 0 ? (
          <span className='flex flex-wrap items-center gap-x-3 gap-y-0.5'>
            <span className='tabular-nums'>
              {formatCOP(total)} en {p.fuentes.length}{' '}
              {p.fuentes.length === 1 ? 'fuente' : 'fuentes'}
            </span>
            {p.estaBalanceado ? (
              <span className='inline-flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-400'>
                <CheckCircle2 className='h-4 w-4' />
                Cubre el valor total
              </span>
            ) : null}
            {soloLectura ? <span>Solo lectura</span> : null}
          </span>
        ) : undefined
      }
      accion={
        <div className='flex flex-wrap items-center gap-2'>
          <BotonIcono
            icon={History}
            label='Historial de cambios del plan'
            onClick={p.onHistorial}
          />
          {p.onDescuento ? (
            <BotonSecundario icon={Percent} onClick={p.onDescuento}>
              {p.tieneDescuento ? 'Modificar descuento' : 'Aplicar descuento'}
            </BotonSecundario>
          ) : null}
          {p.onAjustar ? (
            <BotonPrincipal
              variante='marca'
              icon={SlidersHorizontal}
              onClick={p.onAjustar}
            >
              Ajustar cierre financiero
            </BotonPrincipal>
          ) : null}
        </div>
      }
    >
      <div className='space-y-4'>
        {p.avisos}

        {p.fuentes.length === 0 ? (
          <VacioDetalle icon={Landmark} titulo='Sin fuentes de pago'>
            {p.onAjustar
              ? 'Agrégalas con "Ajustar cierre financiero" para poder registrar abonos.'
              : 'Todavía no se han configurado las fuentes de pago de esta negociación.'}
          </VacioDetalle>
        ) : (
          <>
            {nPend > 0 && p.onIrADocumentos ? (
              <AvisoNegociacion
                tono='ambar'
                icon={AlertTriangle}
                titulo={
                  nPend === 1
                    ? 'Falta 1 documento'
                    : `Faltan ${nPend} documentos`
                }
                texto={
                  nOblig > 0
                    ? `${nOblig} ${nOblig === 1 ? 'es obligatorio' : 'son obligatorios'} para los desembolsos.`
                    : 'Súbelos en la pestaña Documentos.'
                }
                accion={{
                  label: 'Ir a documentos',
                  icon: ArrowUpRight,
                  onClick: p.onIrADocumentos,
                }}
              />
            ) : null}

            <div>
              {total > 0 && p.fuentes.length > 1 ? (
                <div className='mb-1 flex h-2.5 w-full gap-0.5 overflow-hidden rounded-[4px]'>
                  {p.fuentes.map(f => {
                    const pct = ((f.monto_aprobado ?? 0) / total) * 100
                    return (
                      <Tooltip
                        key={f.id}
                        delayDuration={100}
                        content={`${f.tipo}: ${formatCOP(f.monto_aprobado ?? 0)} (${pct.toFixed(1)}%)`}
                      >
                        <span
                          className={cn(
                            'h-full min-w-[6px]',
                            getFuenteColorClasses(config(f.tipo)?.color).barra
                          )}
                          style={{ width: `${pct}%` }}
                        />
                      </Tooltip>
                    )
                  })}
                </div>
              ) : null}

              <ul className='divide-y divide-slate-200 dark:divide-slate-700/60'>
                {p.fuentes.map(fuente => (
                  <FuentePlan
                    key={fuente.id}
                    fuente={fuente}
                    valorVivienda={p.valorVivienda}
                    docsPendientes={p.pendientesPorFuente[fuente.id]}
                    colorToken={config(fuente.tipo)?.color ?? undefined}
                    iconoNombre={config(fuente.tipo)?.icono ?? undefined}
                    cuotasExpandidas={p.cuotasExpandidas[fuente.id]}
                    onToggleCuotas={
                      p.esCredito(fuente.tipo)
                        ? () => p.onToggleCuotas(fuente.id)
                        : undefined
                    }
                    onEditarActa={
                      p.onEditarActa
                        ? () => p.onEditarActa?.(fuente)
                        : undefined
                    }
                    onEditarReferencia={
                      p.onEditarReferencia
                        ? () => p.onEditarReferencia?.(fuente)
                        : undefined
                    }
                  />
                ))}
              </ul>
            </div>

            {p.cuotas}
          </>
        )}
      </div>
    </TarjetaDetalle>
  )
}
