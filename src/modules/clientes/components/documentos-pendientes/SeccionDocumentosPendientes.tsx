'use client'

/**
 * Aviso de documentos pendientes de las fuentes de pago (pestaña
 * "Documentos"): resumen y una fila por documento con su botón para subirlo.
 *
 * Los requisitos salen de vista_documentos_pendientes_fuentes:
 * - Específicos de cada fuente: carta de aprobación del crédito, carta de
 *   asignación de la caja de compensación, carta de Mi Casa Ya…
 * - Compartidos del cliente ("Documentación final"): boleta de registro. Solo
 *   existe tras escriturar: hasta entonces va aparte, en tono tranquilo.
 */

import { useMemo, useState } from 'react'

import { ChevronDown, FileWarning, Upload } from 'lucide-react'

import { useDocumentosPendientes } from '@/modules/clientes/hooks/useDocumentosPendientes'
import type { DocumentoPendiente } from '@/modules/clientes/types/documentos-pendientes.types'
import {
  esBoletaRegistro,
  esParaMasAdelante,
} from '@/modules/clientes/utils/boleta-registro'
import type { DatosEscritura } from '@/modules/viviendas/utils/escritura'
import { cn } from '@/shared/utils/helpers'

import { TIPO_COMPARTIDO as COMPARTIDO, iconoDeFuente } from './estilo-fuente'

interface SeccionDocumentosPendientesProps {
  clienteId: string
  /** Vivienda de la negociación vigente */
  vivienda?: DatosEscritura
  onSubirDocumento?: (
    pendienteId: string,
    tipoDocumento: string,
    metadata: Record<string, unknown>
  ) => void
}

interface FilaPendiente {
  id: string
  fuenteId: string
  etiqueta: string
  tipoDocumento: string
  obligatorio: boolean
  compartido: boolean
  detalle: string
  masAdelante: boolean
  metadata: Record<string, unknown>
}

/** Filas agrupadas por fuente; la documentación final (compartida) va al final */
function ordenarFilas(
  documentos: DocumentoPendiente[],
  vivienda: DatosEscritura | undefined
): FilaPendiente[] {
  const porFuente = new Map<string, FilaPendiente[]>()

  documentos.forEach(doc => {
    if (doc.estado !== 'Pendiente') return
    const tipo = doc.metadata?.tipo_fuente || 'Sin especificar'
    const compartido = tipo === COMPARTIDO
    // ✅ La vista genera 'entidad_fuente' (no 'entidad') en el JSON
    const entidad = doc.metadata?.entidad_fuente
    const detalle = !compartido
      ? `${tipo}${entidad ? ` de ${entidad}` : ''}`
      : esBoletaRegistro(doc.tipo_documento)
        ? 'Documentación final, se obtiene tras la escrituración'
        : 'Documentación final'

    // Los compartidos no tienen fuente: se agrupan todos juntos
    const clave = doc.fuente_pago_id ?? COMPARTIDO
    const grupo = porFuente.get(clave) ?? []
    grupo.push({
      id: doc.id,
      fuenteId: doc.fuente_pago_id,
      etiqueta: tipo,
      tipoDocumento: doc.tipo_documento,
      obligatorio: doc.metadata?.nivel_validacion === 'DOCUMENTO_OBLIGATORIO',
      compartido,
      detalle,
      masAdelante: esParaMasAdelante(doc.tipo_documento, vivienda),
      metadata: doc.metadata,
    })
    porFuente.set(clave, grupo)
  })

  return [...porFuente.values()]
    .flat()
    .sort((a, b) => Number(a.compartido) - Number(b.compartido))
}

const BOTON_SUBIR =
  'inline-flex h-11 w-full flex-shrink-0 items-center justify-center gap-2 rounded-lg border px-5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 dark:focus-visible:ring-white dark:focus-visible:ring-offset-slate-900 sm:h-10 sm:w-auto'
const BOTON_NEGRO =
  'border-transparent bg-zinc-900 text-white hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-slate-200'
const BOTON_CONTORNO =
  'border-slate-300 text-slate-800 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-100 dark:hover:bg-slate-700/60'

function FilaDocumento({
  fila,
  onSubir,
}: {
  fila: FilaPendiente
  onSubir?: (fila: FilaPendiente) => void
}) {
  const Icono = iconoDeFuente(fila.etiqueta)
  const { masAdelante } = fila

  return (
    <li className='flex flex-wrap items-center gap-3 px-4 py-4 sm:flex-nowrap sm:gap-x-6 sm:px-5'>
      {/* Hueco del documento: del tamaño de los archivos de la lista */}
      <span
        aria-hidden
        className={cn(
          'flex h-11 w-10 flex-shrink-0 items-center justify-center self-start rounded-lg border-2 border-dashed',
          masAdelante
            ? 'border-slate-300 bg-slate-50 text-slate-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-400'
            : 'border-amber-400 bg-amber-50 text-amber-700 dark:border-amber-500/70 dark:bg-amber-500/10 dark:text-amber-300'
        )}
      >
        <Icono className='h-5 w-5' />
      </span>
      <div className='min-w-0 flex-1'>
        <p className='break-words text-[15px] font-semibold leading-snug text-slate-900 dark:text-white'>
          {fila.tipoDocumento}
        </p>
        {masAdelante ? (
          <p className='mt-0.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300'>
            <span className='font-semibold text-slate-800 dark:text-slate-100'>
              Más adelante
            </span>
            {' · '}
            Se sube cuando la vivienda esté escriturada. Si ya lo está, márcala
            en la pestaña Negociación.
          </p>
        ) : (
          <p className='mt-0.5 text-sm text-slate-600 dark:text-slate-300'>
            <span
              className={
                fila.obligatorio
                  ? 'font-semibold text-[#c62828] dark:text-red-400'
                  : 'font-medium'
              }
            >
              {fila.obligatorio ? 'Obligatorio' : 'Opcional'}
            </span>
            {' · '}
            {fila.detalle}
          </p>
        )}
      </div>
      {onSubir ? (
        // Negro: el rojo ya es de "Subir documento", justo debajo
        <button
          type='button'
          aria-label={`Subir ${fila.tipoDocumento}`}
          onClick={() => onSubir(fila)}
          className={cn(
            BOTON_SUBIR,
            fila.obligatorio && !masAdelante ? BOTON_NEGRO : BOTON_CONTORNO
          )}
        >
          <Upload aria-hidden className='h-4 w-4' />
          Subir
        </button>
      ) : null}
    </li>
  )
}

export function SeccionDocumentosPendientes({
  clienteId,
  vivienda,
  onSubirDocumento,
}: SeccionDocumentosPendientesProps) {
  const [expandido, setExpandido] = useState(true)

  const { data: documentosPendientes = [], isLoading } =
    useDocumentosPendientes(clienteId)

  const filas = useMemo(
    () => ordenarFilas(documentosPendientes, vivienda),
    [documentosPendientes, vivienda]
  )
  const ahora = filas.filter(f => !f.masAdelante)
  const despues = filas.filter(f => f.masAdelante)

  if (isLoading || filas.length === 0) return null

  const subir = onSubirDocumento
    ? (fila: FilaPendiente) =>
        onSubirDocumento(fila.id, fila.tipoDocumento, {
          ...fila.metadata,
          fuente_pago_id: fila.fuenteId,
        })
    : undefined

  const total = ahora.length
  const obligatorios = ahora.filter(f => f.obligatorio).length

  const necesidad =
    obligatorios === 0
      ? ''
      : obligatorios === total
        ? `Se ${total === 1 ? 'necesita' : 'necesitan'} para los desembolsos. `
        : `${obligatorios} ${obligatorios === 1 ? 'se necesita' : 'se necesitan'} para los desembolsos. `
  const explicacion =
    necesidad +
    (total === 1
      ? 'Al subirlo queda vinculado a su fuente automáticamente.'
      : 'Al subirlos quedan vinculados a su fuente automáticamente.')

  return (
    <div className='space-y-3'>
      {total > 0 ? (
        <section
          role='status'
          className='overflow-hidden rounded-2xl border-2 border-amber-400 bg-white shadow-sm dark:border-amber-500/70 dark:bg-slate-800/60 dark:shadow-none'
        >
          <button
            type='button'
            onClick={() => setExpandido(v => !v)}
            aria-expanded={expandido}
            className='flex w-full items-stretch bg-amber-100 text-left transition-colors hover:bg-amber-200/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zinc-900 dark:bg-amber-500/15 dark:hover:bg-amber-500/20 dark:focus-visible:ring-white'
          >
            {/* Placa con el corte diagonal del logo */}
            <span
              aria-hidden
              className='flex w-14 flex-shrink-0 items-center justify-center bg-amber-400 pr-2 text-zinc-900 [clip-path:polygon(0_0,100%_0,calc(100%_-_0.875rem)_100%,0_100%)] sm:w-[4.5rem]'
            >
              <FileWarning className='h-6 w-6' />
            </span>
            <span className='min-w-0 flex-1 py-3.5 pl-2 sm:pl-3'>
              <span className='block text-base font-bold text-slate-900 dark:text-white'>
                {total === 1
                  ? 'Falta 1 documento de las fuentes de pago'
                  : `Faltan ${total} documentos de las fuentes de pago`}
              </span>
              <span className='mt-0.5 block text-sm leading-relaxed text-slate-700 dark:text-slate-200'>
                {explicacion}
              </span>
            </span>
            <ChevronDown
              aria-hidden
              className={cn(
                'mx-4 h-5 w-5 flex-shrink-0 self-center text-slate-700 transition-transform dark:text-slate-200',
                expandido && 'rotate-180'
              )}
            />
          </button>

          {expandido ? (
            <ul className='divide-y divide-slate-200 dark:divide-slate-700/60'>
              {ahora.map(fila => (
                <FilaDocumento
                  key={`${fila.fuenteId}-${fila.id}`}
                  fila={fila}
                  onSubir={subir}
                />
              ))}
            </ul>
          ) : null}
        </section>
      ) : null}

      {despues.length > 0 ? (
        <ul className='divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white dark:divide-slate-700/60 dark:border-slate-700/60 dark:bg-slate-800/60'>
          {despues.map(fila => (
            <FilaDocumento
              key={`${fila.fuenteId}-${fila.id}`}
              fila={fila}
              onSubir={subir}
            />
          ))}
        </ul>
      ) : null}
    </div>
  )
}
