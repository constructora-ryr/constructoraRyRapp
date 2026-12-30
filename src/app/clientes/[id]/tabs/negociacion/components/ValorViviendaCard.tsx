'use client'

/**
 * De dónde sale lo que paga el cliente, como una cuenta: en fila en pantallas
 * anchas y hacia abajo en las demás. Lo abonado y el saldo no se repiten: ya
 * están en el encabezado.
 */

import type { ReactNode } from 'react'

import {
  Calculator,
  HelpCircle,
  NotebookPen,
  Percent,
  ScrollText,
} from 'lucide-react'

import { formatDateForDisplay } from '@/lib/utils/date.utils'
import {
  type TerminoValor,
  terminosDelValor,
} from '@/modules/clientes/utils/calculo-valor'
import { FilaDato, TarjetaDetalle } from '@/shared/components/detalle'
import { BotonSecundario, formatCOP } from '@/shared/components/list-page'
import { Tooltip } from '@/shared/components/ui'
import { cn } from '@/shared/utils/helpers'

import { CampoEditable } from './CampoEditable'

const TEXTOS: Record<TerminoValor['id'], { label: string; ayuda?: string }> = {
  base: { label: 'Valor base' },
  gastos: {
    label: 'Gastos notariales',
    ayuda:
      'Costos de escrituración que el cliente asume: notaría, registro e impuestos.',
  },
  esquinera: { label: 'Recargo por esquinera' },
  descuento: { label: 'Descuento' },
  ajuste: {
    label: 'Diferencia',
    ayuda:
      'El precio actual de la casa no es el mismo con el que se hizo la negociación.',
  },
  total: {
    label: 'Lo que paga el cliente',
    ayuda: 'Obligación total del cliente con la constructora.',
  },
  intereses: { label: 'Intereses del crédito' },
  totalConIntereses: { label: 'Total con intereses' },
}

export interface ValorViviendaCardProps {
  valorBase: number
  gastosNotariales: number
  recargoEsquinera: number
  valorTotalPagar: number
  /** Intereses del crédito con la constructora (0 = sin crédito) */
  intereses: number
  descuento: {
    monto: number
    porcentaje: number
    tipo: string | null
    motivo: string | null
  }
  valorEscritura: number
  notas: string | null
  puedeEditarEscritura: boolean
  onGuardarEscritura: (valor: number) => Promise<void>
  /** undefined = no se muestra */
  onDescuento?: () => void
  /** Las fuentes suman más de lo que paga el cliente */
  excedente: {
    monto: number
    totalFuentes: number
    porDesembolsar: number
    devuelto: boolean
    fecha?: string | null
  } | null
}

export function ValorViviendaCard(p: ValorViviendaCardProps) {
  const { descuento, excedente } = p
  const terminos = terminosDelValor({ ...p, descuento: descuento.monto })
  const conEscritura =
    p.valorTotalPagar > 0 && p.valorEscritura !== p.valorTotalPagar
  const detalleDescuento = [
    `${descuento.porcentaje.toLocaleString('es-CO', { maximumFractionDigits: 1 })}% del valor`,
    descuento.tipo,
  ]
    .filter(Boolean)
    .join(', ')

  return (
    <TarjetaDetalle
      icon={Calculator}
      titulo='Valor de la vivienda'
      accion={
        p.onDescuento ? (
          <BotonSecundario icon={Percent} onClick={p.onDescuento}>
            {descuento.monto > 0 ? 'Modificar descuento' : 'Aplicar descuento'}
          </BotonSecundario>
        ) : undefined
      }
    >
      <dl className='flex flex-col xl:flex-row xl:items-stretch xl:gap-2 xl:py-1'>
        {terminos.map(t => (
          <Termino key={t.id} termino={t}>
            {t.id === 'descuento' ? detalleDescuento : null}
          </Termino>
        ))}
      </dl>

      {conEscritura || descuento.motivo || p.notas ? (
        <dl className='mt-3 grid gap-x-8 border-t border-slate-200 pt-2 dark:border-slate-700/60 md:grid-cols-2 xl:grid-cols-3'>
          {conEscritura ? (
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
          {descuento.monto > 0 && descuento.motivo ? (
            <FilaDato icon={Percent} tono='verde' label='Motivo del descuento'>
              <span className='whitespace-pre-line font-medium'>
                {descuento.motivo}
              </span>
            </FilaDato>
          ) : null}
          {p.notas ? (
            <FilaDato icon={NotebookPen} tono='ambar' label='Notas'>
              <span className='whitespace-pre-wrap font-medium'>{p.notas}</span>
            </FilaDato>
          ) : null}
        </dl>
      ) : null}

      {excedente ? (
        <dl className='mt-3 grid gap-x-8 gap-y-3 border-t border-dashed border-slate-300 pt-3.5 dark:border-slate-600 sm:grid-cols-3'>
          <Cifra
            label='Aprobado en las fuentes'
            ayuda='Suma de los montos aprobados: crédito, subsidios, cuota inicial.'
            valor={excedente.totalFuentes}
          />
          <Cifra label='Por desembolsar' valor={excedente.porDesembolsar} />
          <Cifra
            fuerte
            label={
              excedente.devuelto
                ? `Excedente devuelto${excedente.fecha ? ` el ${formatDateForDisplay(excedente.fecha)}` : ''}`
                : 'Excedente por devolver'
            }
            ayuda='Las fuentes suman más de lo que paga el cliente. Esa diferencia se le devuelve cuando se completen los desembolsos.'
            valor={excedente.monto}
          />
        </dl>
      ) : null}
    </TarjetaDetalle>
  )
}

/** Un término de la cuenta; los totales van en placa para leer el resultado */
function Termino({
  termino,
  children,
}: {
  termino: TerminoValor
  children?: ReactNode
}) {
  const { label, ayuda } = TEXTOS[termino.id]
  const esTotal = termino.id === 'total' || termino.id === 'totalConIntereses'
  return (
    <div
      className={cn(
        'flex items-baseline gap-2 py-2 xl:flex-1 xl:items-center xl:gap-3 xl:py-2.5',
        esTotal &&
          '-mx-3 my-1 rounded-lg bg-slate-100 px-3 dark:bg-slate-700/50 xl:mx-0 xl:my-0 xl:px-4'
      )}
    >
      {termino.signo ? (
        <span
          aria-hidden
          className='w-3 flex-shrink-0 text-center text-base font-semibold text-slate-500 dark:text-slate-400 xl:text-lg'
        >
          {termino.signo}
        </span>
      ) : (
        <span aria-hidden className='w-3 flex-shrink-0 xl:hidden' />
      )}
      <div className='flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-4 xl:block'>
        <dt className='flex items-center gap-1 text-sm text-slate-600 dark:text-slate-300 xl:text-[13px]'>
          {label}
          {ayuda ? <Ayuda texto={ayuda} /> : null}
        </dt>
        <dd
          className={cn(
            'ml-auto whitespace-nowrap tabular-nums text-slate-900 dark:text-white xl:ml-0',
            esTotal
              ? 'font-[family-name:var(--font-jakarta)] text-base font-bold tracking-tight'
              : 'text-[15px] font-semibold'
          )}
        >
          {formatCOP(termino.valor)}
        </dd>
        {children ? (
          <dd className='w-full text-[13px] text-slate-600 dark:text-slate-400'>
            {children}
          </dd>
        ) : null}
      </div>
    </div>
  )
}

function Cifra({
  label,
  valor,
  ayuda,
  fuerte,
}: {
  label: string
  valor: number
  ayuda?: string
  fuerte?: boolean
}) {
  return (
    <div className='flex flex-wrap items-baseline justify-between gap-x-4 sm:block'>
      <dt className='flex items-center gap-1 text-[13px] text-slate-600 dark:text-slate-400'>
        {label}
        {ayuda ? <Ayuda texto={ayuda} /> : null}
      </dt>
      <dd
        className={cn(
          'text-sm tabular-nums text-slate-900 dark:text-white',
          fuerte ? 'font-bold' : 'font-semibold'
        )}
      >
        {formatCOP(valor)}
      </dd>
    </div>
  )
}

function Ayuda({ texto }: { texto: string }) {
  return (
    <Tooltip content={texto} side='bottom'>
      <button
        type='button'
        aria-label={`Qué es: ${texto}`}
        className='relative cursor-help rounded text-slate-400 before:absolute before:-inset-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400'
      >
        <HelpCircle className='h-3.5 w-3.5' />
      </button>
    </Tooltip>
  )
}
