'use client'

/**
 * Vista previa de un archivo (imagen, PDF u otro) para los visores de la app.
 * - Imagen: zoom, rotación, arrastre y doble clic (useVistaImagen).
 * - PDF: VisorPdf (hojas, zoom, giro). Si no puede abrirlo, queda el visor del
 *   navegador en un iframe.
 * - Avisos de error / sin archivo / no previsualizable, con Reintentar y
 *   Abrir en pestaña nueva, y marca de agua opcional.
 */

import { useState } from 'react'

import {
  AlertCircle,
  Download,
  ExternalLink,
  FileQuestion,
  FileText,
  RefreshCw,
} from 'lucide-react'

import NextImage from 'next/image'

import { cn } from '@/shared/utils/helpers'

import { useVistaImagen } from './useVistaImagen'
import {
  VisorAviso,
  VisorCargando,
  btnAvisoPrimario,
  btnAvisoSecundario,
} from './VisorArchivoEstados'
import {
  FlechasLaterales,
  VisorArchivoHerramientas,
} from './VisorArchivoHerramientas'
import type { VisorNavegacion } from './VisorArchivoModal'
import { VisorPdf } from './VisorPdf'

export type TipoArchivo = 'imagen' | 'pdf' | 'otro'

/** Deduce el tipo a partir del mime o del nombre/ruta del archivo */
export function tipoDeArchivo(
  mime?: string | null,
  nombre?: string | null
): TipoArchivo {
  const m = (mime ?? '').toLowerCase()
  const n = (nombre ?? '').toLowerCase()
  if (m.startsWith('image/') || /\.(jpe?g|png|webp|gif|avif)$/.test(n))
    return 'imagen'
  if (m.includes('pdf') || n.endsWith('.pdf')) return 'pdf'
  return 'otro'
}

interface VisorArchivoPreviewProps {
  /** URL firmada o ruta de la API que redirige a ella (null = preparándose) */
  url: string | null
  tipo: TipoArchivo
  titulo: string
  /** No se pudo obtener la URL (p.ej. el archivo no existe en Storage) */
  errorUrl?: boolean
  /** No hay archivo adjunto: aviso neutro en lugar de error */
  sinArchivo?: { titulo: string; descripcion: string }
  /** Texto en diagonal sobre el archivo (p.ej. "ANULADO") */
  marcaAgua?: string
  /** Botón de descarga cuando el archivo no se puede previsualizar */
  onDescargar?: () => void
  /** Anterior/siguiente en la barra flotante (el teclado lo maneja la carcasa) */
  navegacion?: VisorNavegacion
  /** Tamaño del contenedor (por defecto llena el cuerpo de un visor) */
  className?: string
}

type Estado = 'cargando' | 'listo' | 'error'

export function VisorArchivoPreview({
  url,
  tipo,
  titulo,
  errorUrl = false,
  sinArchivo,
  marcaAgua,
  onDescargar,
  navegacion,
  className,
}: VisorArchivoPreviewProps) {
  const [estado, setEstado] = useState<Estado>('cargando')
  // Cambiar la key fuerza a recargar imagen/iframe
  const [intento, setIntento] = useState(0)
  // VisorPdf no pudo con el archivo: lo muestra el navegador
  const [nativo, setNativo] = useState(false)
  const [pagina, setPagina] = useState({ actual: 1, total: 0 })
  const vista = useVistaImagen(url, estado === 'listo', tipo === 'pdf')
  const conFlechas = !!navegacion && navegacion.total > 1

  // Otro archivo: se reinicia al renderizar y no en un efecto, que podía correr
  // después del onLoad de una imagen ya descargada y dejarla "cargando"
  const [urlVista, setUrlVista] = useState(url)
  if (urlVista !== url) {
    setUrlVista(url)
    setEstado('cargando')
    setIntento(0)
    setNativo(false)
    setPagina({ actual: 1, total: 0 })
  }

  const reintentar = () => {
    setEstado('cargando')
    setNativo(false)
    setIntento(i => i + 1)
  }
  const abrirEnPestana = () => {
    if (url) window.open(url, '_blank', 'noopener')
  }

  const conError = errorUrl || estado === 'error'
  const mostrarArchivo = !!url && !sinArchivo && !conError

  const botonAbrir = url ? (
    <button
      type='button'
      onClick={abrirEnPestana}
      className={btnAvisoSecundario}
    >
      <ExternalLink className='h-3.5 w-3.5' />
      Abrir en pestaña nueva
    </button>
  ) : null

  const contenido = () => {
    if (sinArchivo)
      return (
        <VisorAviso
          icon={FileText}
          tono='neutro'
          titulo={sinArchivo.titulo}
          descripcion={sinArchivo.descripcion}
        />
      )
    if (conError)
      return (
        <VisorAviso
          icon={AlertCircle}
          tono='error'
          titulo='No se pudo cargar el archivo'
          descripcion='Puede ser un problema de conexión o que el archivo ya no esté disponible en el almacenamiento.'
        >
          {url ? (
            <button
              type='button'
              onClick={reintentar}
              className={btnAvisoPrimario}
            >
              <RefreshCw className='h-3.5 w-3.5' />
              Reintentar
            </button>
          ) : null}
          {botonAbrir}
        </VisorAviso>
      )
    if (tipo === 'otro')
      return (
        <VisorAviso
          icon={FileQuestion}
          tono='neutro'
          titulo='Vista previa no disponible'
          descripcion='Este tipo de archivo no se puede mostrar en el navegador. Descárgalo para abrirlo.'
        >
          {onDescargar ? (
            <button
              type='button'
              onClick={onDescargar}
              className={btnAvisoPrimario}
            >
              <Download className='h-3.5 w-3.5' />
              Descargar archivo
            </button>
          ) : null}
          {botonAbrir}
        </VisorAviso>
      )
    if (!url)
      return (
        <VisorCargando
          label='Preparando el archivo…'
          forma={tipo === 'imagen' ? 'imagen' : 'hoja'}
        />
      )
    if (tipo === 'pdf')
      return nativo ? (
        <iframe
          key={`${url}-${intento}`}
          // Sin el panel de miniaturas de Chrome y ajustado al ancho
          src={`${url}#navpanes=0&view=FitH`}
          title={titulo}
          className={cn(
            'absolute inset-x-0 bottom-20 top-0 h-[calc(100%-5rem)] w-full border-0 bg-white',
            conFlechas && 'md:inset-x-20 md:w-[calc(100%-10rem)]'
          )}
        />
      ) : (
        <>
          <VisorPdf
            key={`${url}-${intento}`}
            url={url}
            titulo={titulo}
            zoom={vista.zoom}
            rotacion={vista.rotacion}
            contenedorRef={vista.contenedorRef}
            conFlechas={conFlechas}
            onListo={total => {
              setPagina({ actual: 1, total })
              setEstado('listo')
            }}
            onPagina={actual =>
              setPagina(p => (p.actual === actual ? p : { ...p, actual }))
            }
            onError={motivo => {
              if (motivo === 'inexistente') return setEstado('error')
              setNativo(true)
              setEstado('listo')
            }}
          />
          {estado === 'cargando' ? (
            <VisorCargando label='Cargando documento…' />
          ) : null}
        </>
      )
    return (
      <>
        <div
          ref={vista.contenedorRef}
          {...vista.handlers}
          className={cn(
            'absolute inset-4 bottom-20 touch-none',
            conFlechas && 'md:inset-x-20',
            vista.zoom > 1 && 'cursor-grab active:cursor-grabbing'
          )}
        >
          <div
            className={cn(
              'absolute inset-0',
              !vista.arrastrando && 'transition-transform duration-150 ease-out'
            )}
            style={{ transform: vista.transform }}
          >
            <NextImage
              key={`${url}-${intento}`}
              src={url}
              alt={titulo}
              fill
              unoptimized
              draggable={false}
              className={cn(
                'select-none object-contain drop-shadow-xl transition-opacity duration-300',
                estado === 'listo' ? 'opacity-100' : 'opacity-0'
              )}
              onLoad={() => setEstado('listo')}
              onError={() => setEstado('error')}
            />
          </div>
        </div>
        {estado === 'cargando' ? (
          <VisorCargando label='Cargando imagen…' forma='imagen' />
        ) : null}
      </>
    )
  }

  return (
    <div
      className={cn(
        'relative min-h-[55vh] flex-shrink-0 overflow-hidden bg-slate-200/70 dark:bg-slate-950 md:min-h-0 md:flex-1 md:flex-shrink',
        className
      )}
    >
      {contenido()}

      {marcaAgua && mostrarArchivo ? (
        <div
          aria-hidden
          className='pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden'
        >
          <span className='-rotate-[24deg] select-none rounded-2xl border-[6px] border-rose-500/60 px-10 py-3 text-4xl font-black tracking-[0.2em] text-rose-600/50 sm:text-7xl'>
            {marcaAgua}
          </span>
        </div>
      ) : null}

      {conFlechas ? <FlechasLaterales navegacion={navegacion} /> : null}
      <VisorArchivoHerramientas
        navegacion={navegacion}
        herramientas={mostrarArchivo && tipo !== 'otro'}
        vista={nativo || tipo === 'otro' ? undefined : vista}
        pagina={estado === 'listo' && !nativo ? pagina : undefined}
        lista={estado === 'listo'}
        onAbrirEnPestana={abrirEnPestana}
      />
    </div>
  )
}
