'use client'

import { ArrowRightLeft, CalendarClock, CheckCircle2 } from 'lucide-react'

import { formatDateCompact } from '@/lib/utils/date.utils'
import type {
  CreditoConstructora,
  ProgresoCredito,
  ProximaCuota,
  ResumenCuotas,
} from '@/modules/fuentes-pago/types'
import { BotonSecundario, formatCOP } from '@/shared/components/list-page'
import { cn } from '@/shared/utils/helpers'

interface PanelResumenCreditoProps {
  credito: CreditoConstructora
  resumen: ResumenCuotas
  proximaCuota: ProximaCuota | null
  progresoCredito: ProgresoCredito
  procesando: boolean
  /** Si no se pasa, el botón "Reestructurar" no se muestra (modo lectura) */
  onReestructurar?: () => void
  /** Solo admins. Abre el modal de corrección de fecha de inicio. */
  onCorregirFecha?: () => void
}

/** Días que faltan para el vencimiento (0 = hoy) */
function diasHasta(fecha: string) {
  const vence = new Date(fecha + 'T12:00:00')
  return Math.ceil((vence.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
}

export function PanelResumenCredito({
  credito,
  resumen,
  proximaCuota,
  progresoCredito,
  procesando,
  onReestructurar,
  onCorregirFecha,
}: PanelResumenCreditoProps) {
  return (
    <div className='space-y-5'>
      <div className='flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between'>
        <dl className='grid grid-cols-2 gap-x-8 gap-y-3 sm:flex sm:flex-wrap'>
          <Cifra label='Capital' value={formatCOP(credito.capital)} />
          <Cifra
            label='Interés total'
            value={formatCOP(credito.monto_total - credito.capital)}
          />
          <Cifra
            label='Mora acumulada'
            value={formatCOP(resumen.moraTotal)}
            alerta={resumen.moraTotal > 0}
          />
          <Cifra label='Tasa mensual' value={`${credito.tasa_mensual}%`} />
        </dl>
        {onCorregirFecha || onReestructurar ? (
          <div className='flex flex-wrap gap-2'>
            {onCorregirFecha ? (
              <BotonSecundario
                icon={CalendarClock}
                onClick={onCorregirFecha}
                disabled={procesando}
              >
                Corregir fecha
              </BotonSecundario>
            ) : null}
            {onReestructurar ? (
              <BotonSecundario
                icon={ArrowRightLeft}
                onClick={onReestructurar}
                disabled={procesando}
              >
                Reestructurar
              </BotonSecundario>
            ) : null}
          </div>
        ) : null}
      </div>

      {proximaCuota ? (
        <CuotaPorPagar cuota={proximaCuota} />
      ) : (
        <p className='flex items-start gap-3 rounded-xl bg-emerald-50 p-4 text-[15px] text-slate-700 ring-1 ring-inset ring-emerald-200 dark:bg-emerald-950/30 dark:text-slate-200 dark:ring-emerald-900'>
          <CheckCircle2 className='mt-0.5 h-5 w-5 flex-shrink-0 text-emerald-600 dark:text-emerald-400' />
          <span>
            <strong className='text-slate-900 dark:text-white'>
              Crédito completado.
            </strong>{' '}
            Las {progresoCredito.totalCuotas} cuotas están cubiertas.
          </span>
        </p>
      )}

      {progresoCredito.totalCuotas > 0 ? (
        <div>
          <p className='flex justify-between text-sm tabular-nums text-slate-600 dark:text-slate-300'>
            <span>
              {progresoCredito.cuotasCubiertas} de {progresoCredito.totalCuotas}{' '}
              cuotas cubiertas
            </span>
            <span className='font-semibold text-slate-900 dark:text-white'>
              {progresoCredito.porcentaje}%
            </span>
          </p>
          <div className='mt-1.5 h-2.5 overflow-hidden rounded-[4px] bg-slate-200 dark:bg-slate-700'>
            <div
              className={cn(
                'h-full rounded-[4px]',
                proximaCuota ? 'bg-[#c62828]' : 'bg-emerald-600'
              )}
              style={{ width: `${progresoCredito.porcentaje}%` }}
            />
          </div>
        </div>
      ) : null}
    </div>
  )
}

/** La cuota que sigue: cuándo vence y cuánto hay que pagar */
function CuotaPorPagar({ cuota }: { cuota: ProximaCuota }) {
  const atrasada = cuota.estado === 'Atrasado'
  const dias = diasHasta(cuota.fecha_vencimiento)
  const cerca = !atrasada && dias <= 7

  return (
    <div
      className={cn(
        'flex flex-col gap-4 rounded-xl p-4 ring-1 ring-inset sm:flex-row sm:items-end sm:justify-between',
        atrasada
          ? 'bg-red-50 ring-red-200 dark:bg-red-950/40 dark:ring-red-900'
          : cerca
            ? 'bg-amber-50 ring-amber-200 dark:bg-amber-950/30 dark:ring-amber-900'
            : 'bg-slate-50 ring-slate-200 dark:bg-slate-700/30 dark:ring-slate-700'
      )}
    >
      <div>
        <p className='text-[15px] font-bold text-slate-900 dark:text-white'>
          Próxima cuota: la n.º {cuota.numero_cuota}
        </p>
        <p className='mt-0.5 text-sm text-slate-700 dark:text-slate-300'>
          {atrasada ? 'Venció' : 'Vence'} el{' '}
          {formatDateCompact(cuota.fecha_vencimiento)}
        </p>
        <p
          className={cn(
            'mt-1 text-sm font-semibold',
            atrasada
              ? 'text-[#c62828] dark:text-red-400'
              : cerca
                ? 'text-amber-800 dark:text-amber-300'
                : 'text-slate-600 dark:text-slate-300'
          )}
        >
          {cuota.estado}
          {cuota.dias_atraso > 0
            ? `, ${cuota.dias_atraso} ${cuota.dias_atraso === 1 ? 'día' : 'días'} de atraso`
            : ''}
        </p>
      </div>

      <dl className='space-y-1 text-sm tabular-nums sm:min-w-[16rem]'>
        <div className='flex justify-between gap-6 text-slate-700 dark:text-slate-300'>
          <dt>Valor de la cuota</dt>
          <dd>{formatCOP(cuota.valor_cuota)}</dd>
        </div>
        {cuota.mora_sugerida > 0 ? (
          <div className='flex justify-between gap-6 text-slate-700 dark:text-slate-300'>
            <dt>Mora sugerida</dt>
            <dd>{formatCOP(cuota.mora_sugerida)}</dd>
          </div>
        ) : null}
        <div className='flex items-baseline justify-between gap-6 border-t border-slate-300 pt-1.5 dark:border-slate-600'>
          <dt className='font-semibold text-slate-900 dark:text-white'>
            Total a pagar
          </dt>
          <dd className='font-[family-name:var(--font-jakarta)] text-xl font-extrabold text-slate-900 dark:text-white'>
            {formatCOP(cuota.valor_cuota + (cuota.mora_sugerida ?? 0))}
          </dd>
        </div>
      </dl>
    </div>
  )
}

function Cifra({
  label,
  value,
  alerta = false,
}: {
  label: string
  value: string
  alerta?: boolean
}) {
  return (
    <div>
      <dt className='text-sm text-slate-600 dark:text-slate-400'>{label}</dt>
      <dd
        className={cn(
          'text-lg font-bold tabular-nums',
          alerta
            ? 'text-[#c62828] dark:text-red-400'
            : 'text-slate-900 dark:text-white'
        )}
      >
        {value}
      </dd>
    </div>
  )
}
