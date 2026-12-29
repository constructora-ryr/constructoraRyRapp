'use client'

/** Panel de datos del visor de documentos: resumen, fechas, metadata y archivo */

import type { ReactNode } from 'react'

import { formatDateCompact } from '@/lib/utils/date.utils'
import { visorArchivoStyles as v } from '@/shared/components/visor-archivo'
import { cn } from '@/shared/utils/helpers'

import { DocumentoProyecto, formatFileSize } from '../../types/documento.types'
import { colorCategoria } from '../../utils/categoria-color'
import {
  diasHasta,
  entradasMetadataVisibles,
  formatearValorMetadata,
  humanizarCampoMetadata,
} from '../../utils/documento-viewer.utils'
import { CategoriaIcon } from '../shared/categoria-icon'

const s = v.sidebar

function Seccion({
  titulo,
  children,
}: {
  titulo: string
  children: ReactNode
}) {
  return (
    <section>
      <h3 className={s.sectionTitle}>{titulo}</h3>
      <div className={s.card}>{children}</div>
    </section>
  )
}

function Fila({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={s.row}>
      <p className={s.rowLabel}>{label}</p>
      <div className={cn(s.rowValue, 'break-words')}>{children}</div>
    </div>
  )
}

const SinRegistrar = () => (
  <span className='font-normal text-slate-500 dark:text-slate-400'>
    Sin registrar
  </span>
)

function Vencimiento({ fecha }: { fecha: string | null | undefined }) {
  const dias = diasHasta(fecha)
  if (dias === null || !fecha) return <SinRegistrar />
  const aviso =
    dias < 0
      ? {
          texto: 'Vencido',
          clase: 'text-[#c62828] dark:text-red-400',
        }
      : dias <= 30
        ? {
            texto:
              dias === 0
                ? 'Vence hoy'
                : `Vence en ${dias} ${dias === 1 ? 'día' : 'días'}`,
            clase: 'text-amber-800 dark:text-amber-300',
          }
        : null
  return (
    <span className='flex flex-wrap items-center gap-2'>
      {formatDateCompact(fecha)}
      {aviso ? (
        <span className={cn('text-sm font-semibold', aviso.clase)}>
          {aviso.texto}
        </span>
      ) : null}
    </span>
  )
}

export function DocumentoViewerSidebar({
  documento,
}: {
  documento: DocumentoProyecto
}) {
  const { categoria } = documento
  const hexCategoria = colorCategoria(categoria?.color)
  const metadata = entradasMetadataVisibles(documento.metadata)
  const extension =
    documento.nombre_archivo?.split('.').pop()?.toUpperCase() || 'N/A'
  const emision =
    diasHasta(documento.fecha_documento) !== null
      ? documento.fecha_documento
      : null
  const subido = diasHasta(documento.fecha_creacion) !== null

  return (
    <aside className={s.container}>
      {categoria || documento.descripcion ? (
        <Seccion titulo='Resumen'>
          <div className='space-y-3 py-1'>
            {categoria ? (
              <span className='flex items-center gap-2 text-[15px] font-semibold text-slate-900 dark:text-white'>
                <CategoriaIcon
                  icono={categoria.icono}
                  color={hexCategoria}
                  size={20}
                />
                {categoria.nombre}
              </span>
            ) : null}
            {documento.descripcion ? (
              <p className='text-sm leading-relaxed text-slate-600 dark:text-slate-300'>
                {documento.descripcion}
              </p>
            ) : null}
          </div>
        </Seccion>
      ) : null}

      <Seccion titulo='Fechas'>
        <Fila label='Emisión del documento'>
          {emision ? formatDateCompact(emision) : <SinRegistrar />}
        </Fila>
        <div className={s.divider} />
        <Fila label='Vencimiento'>
          <Vencimiento fecha={documento.fecha_vencimiento} />
        </Fila>
        <div className={s.divider} />
        <Fila label='Subido al sistema'>
          {subido ? (
            new Date(documento.fecha_creacion).toLocaleString('es-CO', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })
          ) : (
            <SinRegistrar />
          )}
        </Fila>
        <div className={s.divider} />
        <Fila label='Subido por'>
          {documento.usuario
            ? `${documento.usuario.nombres} ${documento.usuario.apellidos}`
            : 'Desconocido'}
        </Fila>
      </Seccion>

      {metadata.length > 0 ? (
        <Seccion titulo='Información adicional'>
          {metadata.map(([key, value], i) => (
            <div key={key}>
              {i > 0 ? <div className={s.divider} /> : null}
              <Fila label={humanizarCampoMetadata(key)}>
                {formatearValorMetadata(
                  key,
                  value,
                  documento.metadata ?? undefined
                )}
              </Fila>
            </div>
          ))}
        </Seccion>
      ) : null}

      <Seccion titulo='Archivo'>
        <dl className='grid grid-cols-3 gap-3 py-1'>
          {[
            ['Tipo', extension],
            ['Tamaño', formatFileSize(documento.tamano_bytes)],
            ['Versión', String(documento.version)],
          ].map(([label, valor]) => (
            <div key={label}>
              <dt className={s.rowLabel}>{label}</dt>
              <dd className={s.rowValue}>{valor}</dd>
            </div>
          ))}
        </dl>
      </Seccion>
    </aside>
  )
}
