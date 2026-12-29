'use client'

/**
 * Aviso de documentos pendientes de las fuentes de pago (pestaña
 * "Documentos"): resumen y una fila por documento con su botón para subirlo.
 *
 * Los requisitos salen de vista_documentos_pendientes_fuentes:
 * - Específicos de cada fuente: carta de aprobación del crédito, carta de
 *   asignación de la caja de compensación, carta de Mi Casa Ya…
 * - Compartidos del cliente ("Documentación final"): boleta de registro.
 */

import { useMemo, useState } from 'react'

import { ChevronDown, FileWarning, Upload } from 'lucide-react'

import { useDocumentosPendientes } from '@/modules/clientes/hooks/useDocumentosPendientes'
import { BotonSecundario } from '@/shared/components/list-page'
import { cn } from '@/shared/utils/helpers'

import { TIPO_COMPARTIDO as COMPARTIDO, iconoDeFuente } from './estilo-fuente'

interface SeccionDocumentosPendientesProps {
  clienteId: string
  onSubirDocumento?: (
    pendienteId: string,
    tipoDocumento: string,
    metadata: Record<string, unknown>
  ) => void
}

interface FilaPendiente {
  id: string
  fuenteId: string
  tipoDocumento: string
  obligatorio: boolean
  compartido: boolean
  metadata: Record<string, unknown>
}

interface GrupoFuente {
  fuenteId: string
  etiqueta: string
  entidad: string
  compartido: boolean
  filas: FilaPendiente[]
}

export function SeccionDocumentosPendientes({
  clienteId,
  onSubirDocumento,
}: SeccionDocumentosPendientesProps) {
  const [expandido, setExpandido] = useState(true)

  const { data: documentosPendientes = [], isLoading } =
    useDocumentosPendientes(clienteId)

  // Agrupar por fuente; la documentación final (compartida) va al final
  const grupos = useMemo(() => {
    const porFuente: Record<string, GrupoFuente> = {}

    documentosPendientes.forEach(doc => {
      if (doc.estado !== 'Pendiente') return
      const tipo = doc.metadata?.tipo_fuente || 'Sin especificar'
      const compartido = tipo === COMPARTIDO
      // Los compartidos no tienen fuente: se agrupan todos juntos
      const fuenteId = doc.fuente_pago_id ?? COMPARTIDO

      porFuente[fuenteId] ??= {
        fuenteId,
        etiqueta: compartido ? 'Documentación final' : tipo,
        // ✅ La vista genera 'entidad_fuente' (no 'entidad') en el JSON
        entidad: compartido ? '' : doc.metadata?.entidad_fuente || '',
        compartido,
        filas: [],
      }

      porFuente[fuenteId].filas.push({
        id: doc.id,
        fuenteId: doc.fuente_pago_id,
        tipoDocumento: doc.tipo_documento,
        obligatorio: doc.metadata?.nivel_validacion === 'DOCUMENTO_OBLIGATORIO',
        compartido,
        metadata: doc.metadata,
      })
    })

    return Object.values(porFuente).sort(
      (a, b) => Number(a.compartido) - Number(b.compartido)
    )
  }, [documentosPendientes])

  const total = grupos.reduce((s, g) => s + g.filas.length, 0)
  const obligatorios = grupos.reduce(
    (s, g) => s + g.filas.filter(f => f.obligatorio).length,
    0
  )

  if (isLoading || total === 0) return null

  return (
    <section
      role='status'
      className='overflow-hidden rounded-2xl bg-amber-50 ring-1 ring-inset ring-amber-200 dark:bg-amber-950/30 dark:ring-amber-900'
    >
      <button
        type='button'
        onClick={() => setExpandido(v => !v)}
        aria-expanded={expandido}
        className='flex w-full items-start gap-3 p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-500 sm:px-5'
      >
        <FileWarning
          aria-hidden
          className='mt-0.5 h-6 w-6 flex-shrink-0 text-amber-600 dark:text-amber-400'
        />
        <span className='min-w-0 flex-1'>
          <span className='block text-[15px] font-bold text-slate-900 dark:text-white'>
            {total === 1
              ? 'Falta 1 documento de las fuentes de pago'
              : `Faltan ${total} documentos de las fuentes de pago`}
          </span>
          <span className='mt-0.5 block text-sm leading-relaxed text-slate-700 dark:text-slate-300'>
            {obligatorios > 0
              ? `${obligatorios === total ? 'Se necesitan' : `${obligatorios} ${obligatorios === 1 ? 'se necesita' : 'se necesitan'}`} para los desembolsos. `
              : ''}
            Al subirlos quedan vinculados a su fuente automáticamente.
          </span>
        </span>
        <ChevronDown
          aria-hidden
          className={cn(
            'mt-0.5 h-5 w-5 flex-shrink-0 text-slate-600 transition-transform dark:text-slate-300',
            expandido && 'rotate-180'
          )}
        />
      </button>

      {expandido ? (
        <ul className='divide-y divide-slate-200 border-t border-amber-200 bg-white dark:divide-slate-700/60 dark:border-amber-900 dark:bg-slate-800/60'>
          {grupos.flatMap(g =>
            g.filas.map(fila => {
              const Icono = iconoDeFuente(
                g.compartido ? COMPARTIDO : g.etiqueta
              )
              return (
                <li
                  key={`${g.fuenteId}-${fila.id}`}
                  className='flex items-center gap-3 px-4 py-3 sm:px-5'
                >
                  <Icono
                    aria-hidden
                    className='h-5 w-5 flex-shrink-0 self-start text-slate-500 dark:text-slate-400'
                  />
                  <div className='min-w-0 flex-1'>
                    <p className='break-words text-[15px] font-semibold leading-snug text-slate-900 dark:text-white'>
                      {fila.tipoDocumento}
                    </p>
                    <p className='text-sm text-slate-600 dark:text-slate-300'>
                      {fila.obligatorio ? (
                        <span className='font-semibold text-[#c62828] dark:text-red-400'>
                          Obligatorio
                        </span>
                      ) : (
                        'Opcional'
                      )}
                      {', '}
                      {g.compartido
                        ? 'documentación final, se obtiene tras la escrituración'
                        : `${g.etiqueta}${g.entidad ? ` de ${g.entidad}` : ''}`}
                    </p>
                  </div>
                  {onSubirDocumento ? (
                    <BotonSecundario
                      icon={Upload}
                      onClick={() =>
                        onSubirDocumento(fila.id, fila.tipoDocumento, {
                          ...fila.metadata,
                          fuente_pago_id: fila.fuenteId,
                        })
                      }
                    >
                      Subir
                    </BotonSecundario>
                  ) : null}
                </li>
              )
            })
          )}
        </ul>
      ) : null}
    </section>
  )
}
