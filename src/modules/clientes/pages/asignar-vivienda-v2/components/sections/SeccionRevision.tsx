'use client'

/**
 * Paso 3 de Asignar vivienda: qué se va a confirmar (casa, cliente, total y
 * si las fuentes lo cubren), el valor de la casa, cómo se paga y las notas.
 */

import { useCallback, useMemo, useState } from 'react'

import {
  AlertTriangle,
  Banknote,
  CheckCircle2,
  Download,
  FileText,
  Home,
  Loader2,
  StickyNote,
} from 'lucide-react'

import { formatCurrency } from '@/lib/utils/format.utils'
import { logger } from '@/lib/utils/logger'
import type {
  FuentePagoConfiguracion,
  ViviendaDetalle,
} from '@/modules/clientes/components/asignar-vivienda/types'
import { LABELS_TIPO_DESCUENTO } from '@/modules/clientes/constants/descuento.constants'
import { generarPDFPreview } from '@/modules/clientes/services/pdf-negociacion-preview.service'
import { useEntidadesFinancierasCombinadas } from '@/modules/configuracion/hooks/useEntidadesFinancierasParaFuentes'
import type { TipoFuentePagoConCampos } from '@/modules/configuracion/types/campos-dinamicos.types'
import {
  AVISO,
  BOTONES,
  ListaResumen,
  SeccionResumen,
} from '@/shared/components/accordion-wizard'
import { getFuenteColorClasses } from '@/shared/constants/fuentes-pago.constants'
import { cn } from '@/shared/utils/helpers'

import { FilaFuenteRevision, montoFuente } from './revision/FilaFuenteRevision'

interface SeccionRevisionProps {
  clienteNombre: string
  proyectoNombre: string
  viviendaSeleccionada: ViviendaDetalle | null
  valorBase: number
  gastosNotariales: number
  recargoEsquinera: number
  descuentoAplicado: number
  valorTotal: number
  valorEscrituraPublica: number
  aplicarDescuento: boolean
  tipoDescuento: string
  notas: string
  fuentes: FuentePagoConfiguracion[]
  tiposConCampos: TipoFuentePagoConCampos[]
  onEditarSeccion1: () => void
  onEditarSeccion2: () => void
}

function Fila({
  etiqueta,
  valor,
  tono = 'normal',
}: {
  etiqueta: string
  valor: string
  tono?: 'normal' | 'descuento' | 'total'
}) {
  return (
    <div
      className={cn(
        'flex items-center justify-between gap-3 py-1 text-sm',
        tono === 'total' &&
          'mt-1 border-t border-slate-200 pt-2 dark:border-slate-700'
      )}
    >
      <span
        className={
          tono === 'total'
            ? 'font-semibold text-slate-900 dark:text-white'
            : 'text-slate-600 dark:text-slate-300'
        }
      >
        {etiqueta}
      </span>
      <span
        className={cn(
          'tabular-nums',
          tono === 'total'
            ? 'text-base font-bold text-slate-900 dark:text-white'
            : tono === 'descuento'
              ? 'font-semibold text-emerald-700 dark:text-emerald-400'
              : 'font-semibold text-slate-900 dark:text-white'
        )}
      >
        {valor}
      </span>
    </div>
  )
}

export function SeccionRevision({
  clienteNombre,
  proyectoNombre,
  viviendaSeleccionada,
  valorBase,
  gastosNotariales,
  recargoEsquinera,
  descuentoAplicado,
  valorTotal,
  valorEscrituraPublica,
  aplicarDescuento,
  tipoDescuento,
  notas,
  fuentes,
  tiposConCampos,
  onEditarSeccion1,
  onEditarSeccion2,
}: SeccionRevisionProps) {
  const { entidades } = useEntidadesFinancierasCombinadas()
  const [generandoPDF, setGenerandoPDF] = useState(false)

  const fuentesActivas = useMemo(
    () => fuentes.filter(f => f.enabled && f.config !== null),
    [fuentes]
  )
  const totalFuentes = fuentesActivas.reduce(
    (suma, f) => suma + montoFuente(f, tiposConCampos),
    0
  )
  const diferencia = totalFuentes - valorTotal
  const cuadra = Math.abs(diferencia) < 1
  const subtotal = valorBase + gastosNotariales + recargoEsquinera
  const conDescuento = aplicarDescuento && descuentoAplicado > 0
  const pctDescuento = subtotal > 0 ? (descuentoAplicado / subtotal) * 100 : 0
  const escrituraDistinta =
    valorEscrituraPublica > 0 &&
    Math.abs(valorEscrituraPublica - valorTotal) > 1000

  const casa = viviendaSeleccionada
    ? `Manzana ${viviendaSeleccionada.manzana_nombre ?? '?'} · Casa ${viviendaSeleccionada.numero}`
    : '—'

  const handleDescargarPDF = useCallback(async () => {
    setGenerandoPDF(true)
    try {
      const partes = clienteNombre.trim().split(' ')
      await generarPDFPreview({
        cliente: {
          nombres: partes[0] ?? '',
          apellidos: partes.slice(1).join(' '),
        },
        vivienda: {
          proyecto: proyectoNombre,
          manzana: viviendaSeleccionada?.manzana_nombre,
          numeroVivienda: viviendaSeleccionada?.numero?.toString() ?? '',
        },
        valorBase: valorBase + recargoEsquinera,
        gastosNotariales: gastosNotariales > 0 ? gastosNotariales : undefined,
        descuento: descuentoAplicado,
        valorFinal: valorTotal,
        valorEscrituraPublica:
          valorEscrituraPublica > 0 ? valorEscrituraPublica : undefined,
        fuentesPago: fuentesActivas.map(f => ({
          tipo: f.tipo,
          monto: montoFuente(f, tiposConCampos),
          entidad: f.config?.entidad
            ? (entidades.find(e => e.value === f.config?.entidad)?.label ??
              f.config.entidad)
            : undefined,
        })),
        notas: notas || undefined,
      })
    } catch (err) {
      logger.error('Error generando PDF:', err)
    } finally {
      setGenerandoPDF(false)
    }
  }, [
    clienteNombre,
    proyectoNombre,
    viviendaSeleccionada,
    valorBase,
    recargoEsquinera,
    gastosNotariales,
    descuentoAplicado,
    valorTotal,
    valorEscrituraPublica,
    fuentesActivas,
    tiposConCampos,
    entidades,
    notas,
  ])

  return (
    <div className='space-y-4'>
      {/* Lo que se va a confirmar */}
      <div className='rounded-lg bg-slate-100 p-4 dark:bg-slate-700/50'>
        <p className='font-[family-name:var(--font-jakarta)] text-base font-bold tracking-tight text-slate-900 dark:text-white'>
          {casa}
        </p>
        <p className='mt-0.5 text-sm text-slate-700 dark:text-slate-300'>
          Para {clienteNombre}
          {proyectoNombre ? ` · ${proyectoNombre}` : ''}
        </p>
        <div className='mt-3 flex flex-wrap items-end justify-between gap-x-4 gap-y-2 border-t border-slate-300 pt-3 dark:border-slate-600'>
          <div>
            <p className='text-[13px] text-slate-700 dark:text-slate-300'>
              Total a pagar
            </p>
            <p className='font-[family-name:var(--font-jakarta)] text-2xl font-bold tabular-nums leading-tight tracking-tight text-slate-900 dark:text-white'>
              {formatCurrency(valorTotal)}
            </p>
          </div>
          <span
            className={cn(
              'inline-flex items-center gap-1.5 text-sm font-semibold',
              cuadra
                ? 'text-emerald-800 dark:text-emerald-300'
                : 'text-amber-900 dark:text-amber-300'
            )}
          >
            {cuadra ? (
              <CheckCircle2 className='h-4 w-4' aria-hidden />
            ) : (
              <AlertTriangle className='h-4 w-4' aria-hidden />
            )}
            {cuadra
              ? 'Cubierto al 100 %'
              : diferencia > 0
                ? `Sobran ${formatCurrency(diferencia)}`
                : `Faltan ${formatCurrency(-diferencia)}`}
          </span>
        </div>
      </div>

      <ListaResumen>
        {/* Valor de la casa */}
        <SeccionResumen
          titulo='Valor de la casa'
          icon={Home}
          onEditar={onEditarSeccion1}
        >
          <Fila etiqueta='Valor de la casa' valor={formatCurrency(valorBase)} />
          {gastosNotariales > 0 ? (
            <Fila
              etiqueta='Gastos notariales'
              valor={`+ ${formatCurrency(gastosNotariales)}`}
            />
          ) : null}
          {recargoEsquinera > 0 ? (
            <Fila
              etiqueta='Recargo esquinera'
              valor={`+ ${formatCurrency(recargoEsquinera)}`}
            />
          ) : null}
          {conDescuento ? (
            <Fila
              etiqueta={`Descuento ${pctDescuento.toFixed(1)} %${
                tipoDescuento
                  ? ` · ${LABELS_TIPO_DESCUENTO[tipoDescuento as keyof typeof LABELS_TIPO_DESCUENTO] ?? tipoDescuento}`
                  : ''
              }`}
              valor={`− ${formatCurrency(descuentoAplicado)}`}
              tono='descuento'
            />
          ) : null}
          <Fila
            etiqueta='Total a pagar'
            valor={formatCurrency(valorTotal)}
            tono='total'
          />

          {valorEscrituraPublica > 0 ? (
            <p
              className={cn(
                escrituraDistinta ? AVISO.ambar : AVISO.gris,
                'mt-3'
              )}
            >
              <FileText className='mt-px h-4 w-4 flex-shrink-0' />
              <span>
                Valor en escritura pública:{' '}
                <strong className='tabular-nums'>
                  {formatCurrency(valorEscrituraPublica)}
                </strong>
                {escrituraDistinta
                  ? '. Es distinto del total a pagar; revisa que sea intencional.'
                  : ''}
              </span>
            </p>
          ) : null}
        </SeccionResumen>

        {/* Cómo se paga */}
        <SeccionResumen
          titulo='Cómo se paga'
          icon={Banknote}
          onEditar={onEditarSeccion2}
        >
          <div className='mb-1 flex h-2 overflow-hidden rounded-[4px] bg-slate-200 dark:bg-slate-700'>
            {fuentesActivas.map(f => (
              <span
                key={f.tipo}
                className={cn(
                  'h-full',
                  getFuenteColorClasses(
                    tiposConCampos.find(t => t.nombre === f.tipo)?.color
                  ).barra
                )}
                style={{
                  width: `${valorTotal > 0 ? Math.min((montoFuente(f, tiposConCampos) / valorTotal) * 100, 100) : 0}%`,
                }}
              />
            ))}
          </div>
          <div className='divide-y divide-slate-200 dark:divide-slate-700/60'>
            {fuentesActivas.map(f => (
              <FilaFuenteRevision
                key={f.tipo}
                f={f}
                tiposConCampos={tiposConCampos}
                entidades={entidades}
                valorTotal={valorTotal}
              />
            ))}
          </div>
          {!cuadra ? (
            <p className={cn(AVISO.ambar, 'mt-2')}>
              <AlertTriangle className='mt-px h-4 w-4 flex-shrink-0' />
              {diferencia > 0
                ? `Las fuentes suman ${formatCurrency(totalFuentes)}: se devolverán ${formatCurrency(diferencia)} al cliente.`
                : `Las fuentes suman ${formatCurrency(totalFuentes)}: faltan ${formatCurrency(-diferencia)}.`}
            </p>
          ) : null}
        </SeccionResumen>

        {notas ? (
          <SeccionResumen
            titulo='Notas'
            icon={StickyNote}
            onEditar={onEditarSeccion1}
          >
            <p className='whitespace-pre-line text-sm text-slate-700 dark:text-slate-200'>
              {notas}
            </p>
          </SeccionResumen>
        ) : null}
      </ListaResumen>

      <div className='flex justify-end'>
        <button
          type='button'
          onClick={handleDescargarPDF}
          disabled={generandoPDF}
          className={BOTONES.secundario}
        >
          {generandoPDF ? (
            <Loader2 className='h-4 w-4 animate-spin' />
          ) : (
            <Download className='h-4 w-4' />
          )}
          {generandoPDF ? 'Generando PDF…' : 'Descargar resumen PDF'}
        </button>
      </div>
    </div>
  )
}
