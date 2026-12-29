'use client'

/**
 * Estado de cuenta: de dónde sale lo que paga el cliente, cuánto cubren las
 * fuentes y cuánto falta. Se lee como una cuenta, de arriba a abajo.
 */

import type { ReactNode } from 'react'

import { Calculator, HelpCircle } from 'lucide-react'

import { formatDateForDisplay } from '@/lib/utils/date.utils'
import { CabeceraTarjeta } from '@/shared/components/detalle'
import { formatCOP } from '@/shared/components/list-page'
import { Tooltip } from '@/shared/components/ui'
import { cn } from '@/shared/utils/helpers'

interface EstadoDeCuentaProps {
  valorBase: number
  gastosNotariales: number
  recargoEsquinera: number
  descuento: number
  valorTotalPagar: number
  /** Intereses del crédito con la constructora (0 = sin crédito) */
  intereses: number
  totalFuentes: number
  totalAbonado: number
  /** Lo que falta por cobrar (misma cifra del encabezado) */
  saldo: number
  diferencia: number
  estadoDevolucion?: 'pendiente' | 'procesada' | null
  montoDevolucion?: number | null
  fechaDevolucion?: string | null
}

export function EstadoDeCuenta({
  valorBase,
  gastosNotariales,
  recargoEsquinera,
  descuento,
  valorTotalPagar,
  intereses,
  totalFuentes,
  totalAbonado,
  saldo,
  diferencia,
  estadoDevolucion,
  montoDevolucion,
  fechaDevolucion,
}: EstadoDeCuentaProps) {
  const valorComercial = valorBase + gastosNotariales + recargoEsquinera
  const conAjustes = valorComercial !== valorBase || descuento > 0
  const excedente = diferencia < 0 ? Math.abs(diferencia) : 0
  const devuelto = estadoDevolucion === 'procesada'

  return (
    <div className='flex min-w-0 flex-col border-t border-slate-200 bg-slate-50 dark:border-slate-700/60 dark:bg-slate-900/40 lg:border-l lg:border-t-0'>
      <CabeceraTarjeta icon={Calculator} titulo='Estado de cuenta' />
      <div className='flex flex-1 flex-col px-4 py-3.5 sm:px-5'>
        <dl className='flex flex-1 flex-col justify-between gap-1'>
          {conAjustes ? (
            <Linea label='Valor base' valor={formatCOP(valorBase)} />
          ) : null}
          {gastosNotariales > 0 ? (
            <Linea
              label='Gastos notariales'
              valor={`+ ${formatCOP(gastosNotariales)}`}
              ayuda='Costos de escrituración que el cliente asume: notaría, registro e impuestos.'
            />
          ) : null}
          {recargoEsquinera > 0 ? (
            <Linea
              label='Recargo por esquinera'
              valor={`+ ${formatCOP(recargoEsquinera)}`}
            />
          ) : null}
          {descuento > 0 ? (
            <Linea label='Descuento' valor={`− ${formatCOP(descuento)}`} />
          ) : null}
          <Linea
            total
            sinLinea={!conAjustes}
            label='Lo que paga el cliente'
            valor={formatCOP(valorTotalPagar)}
            ayuda='Obligación total del cliente con la constructora.'
          />
          {intereses > 0 ? (
            <>
              <Linea
                label='Intereses del crédito'
                valor={`+ ${formatCOP(intereses)}`}
              />
              <Linea
                total
                label='Total con intereses'
                valor={formatCOP(valorTotalPagar + intereses)}
              />
            </>
          ) : null}
          <Linea
            label='Abonado'
            valor={`− ${formatCOP(totalAbonado)}`}
            ayuda='Suma de los pagos recibidos hasta ahora.'
          />
          <div
            className={cn(
              'flex flex-wrap items-center justify-between gap-x-4',
              // La caja solo aparece cuando hay deuda: es lo que hay que ver
              saldo > 0
                ? '!mt-2 rounded-lg bg-red-50 px-3 py-2.5 text-[#c62828] ring-1 ring-inset ring-red-200 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-500/30'
                : 'border-t border-slate-300 pt-2 text-emerald-700 dark:border-slate-600 dark:text-emerald-400'
            )}
          >
            <dt className='text-sm font-semibold'>Falta por pagar</dt>
            <dd
              className={cn(
                'ml-auto font-bold tabular-nums',
                saldo > 0
                  ? 'font-[family-name:var(--font-jakarta)] text-lg tracking-tight'
                  : 'text-sm'
              )}
            >
              {formatCOP(saldo)}
            </dd>
          </div>
        </dl>

        {excedente > 0 ? (
          <dl className='mt-5 space-y-1 border-t border-dashed border-slate-300 pt-4 dark:border-slate-600'>
            <Linea
              label='Aprobado en las fuentes'
              valor={formatCOP(totalFuentes)}
              ayuda='Suma de los montos aprobados: crédito, subsidios, cuota inicial.'
            />
            <Linea
              label='Por desembolsar'
              valor={formatCOP(Math.max(0, totalFuentes - totalAbonado))}
            />
            <Linea
              total
              label={
                devuelto
                  ? `Excedente devuelto${fechaDevolucion ? ` el ${formatDateForDisplay(fechaDevolucion)}` : ''}`
                  : 'Excedente por devolver'
              }
              valor={formatCOP(
                devuelto ? (montoDevolucion ?? excedente) : excedente
              )}
              ayuda={`Las fuentes suman ${formatCOP(excedente)} más de lo que paga el cliente. Esa diferencia se le devuelve cuando se completen los desembolsos.`}
            />
          </dl>
        ) : null}
      </div>
    </div>
  )
}

function Linea({
  label,
  valor,
  total,
  sinLinea,
  ayuda,
}: {
  label: ReactNode
  valor: string
  total?: boolean
  sinLinea?: boolean
  ayuda?: string
}) {
  return (
    <div
      className={cn(
        'flex flex-wrap items-baseline justify-between gap-x-4 py-1',
        total && !sinLinea
          ? 'border-t border-slate-300 pt-2 dark:border-slate-600'
          : ''
      )}
    >
      <dt
        className={cn(
          'flex items-center gap-1 text-sm',
          total
            ? 'font-semibold text-slate-900 dark:text-white'
            : 'text-slate-600 dark:text-slate-300'
        )}
      >
        {label}
        {ayuda ? (
          <Tooltip content={ayuda} side='bottom'>
            <button
              type='button'
              aria-label={`Qué es: ${ayuda}`}
              className='relative cursor-help rounded text-slate-400 before:absolute before:-inset-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400'
            >
              <HelpCircle className='h-3.5 w-3.5' />
            </button>
          </Tooltip>
        ) : null}
      </dt>
      <dd
        className={cn(
          'ml-auto text-sm tabular-nums',
          total
            ? 'font-bold text-slate-900 dark:text-white'
            : 'text-slate-700 dark:text-slate-200'
        )}
      >
        {valor}
      </dd>
    </div>
  )
}
