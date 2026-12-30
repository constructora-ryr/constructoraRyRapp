'use client'

/**
 * PDF en hojas, una debajo de otra, con las mismas herramientas que las
 * imágenes. Solo dibuja las páginas cercanas a la pantalla. Funciona igual en
 * celular, donde el visor del navegador no se puede incrustar.
 */

import { useEffect, useRef, useState, type RefObject } from 'react'

import { cn } from '@/shared/utils/helpers'

import {
  WASM_URL,
  cargarPdfJs,
  esArchivoInexistente,
  type PdfDocumento,
  type PdfPagina,
} from './pdfjs'
import estilos from './visor-pdf.module.css'

/** Ancho de una hoja al 100 % (px); en pantallas angostas, lo que quepa */
const ANCHO_HOJA = 860
/** Tope del lienzo: por encima, los celulares lo dejan en blanco */
const PIXELES_MAX = 12_000_000

interface VisorPdfProps {
  url: string
  titulo: string
  zoom: number
  rotacion: number
  contenedorRef: RefObject<HTMLDivElement | null>
  /** Deja libre el espacio de las flechas laterales */
  conFlechas: boolean
  onListo: (paginas: number) => void
  onPagina: (pagina: number) => void
  onError: (motivo: 'inexistente' | 'incompatible') => void
}

export function VisorPdf({
  url,
  titulo,
  zoom,
  rotacion,
  contenedorRef,
  conFlechas,
  onListo,
  onPagina,
  onError,
}: VisorPdfProps) {
  const [paginas, setPaginas] = useState<PdfPagina[]>([])
  const [ancho, setAncho] = useState(0)
  const avisos = useRef({ onListo, onPagina, onError })
  avisos.current = { onListo, onPagina, onError }

  useEffect(() => {
    let cancelado = false
    let cerrar: (() => Promise<void>) | undefined
    const abrir = async () => {
      const pdfjs = await cargarPdfJs()
      if (cancelado) return
      const tarea = pdfjs.getDocument({ url, wasmUrl: WASM_URL })
      cerrar = () => tarea.destroy()
      const doc: PdfDocumento = await tarea.promise
      const todas = await Promise.all(
        Array.from({ length: doc.numPages }, (_, i) => doc.getPage(i + 1))
      )
      if (cancelado) return
      setPaginas(todas)
      avisos.current.onListo(todas.length)
    }
    abrir().catch(e => {
      if (!cancelado)
        avisos.current.onError(
          esArchivoInexistente(e) ? 'inexistente' : 'incompatible'
        )
    })
    return () => {
      cancelado = true
      setPaginas([])
      void cerrar?.()
    }
  }, [url])

  // Ancho disponible (cambia al girar el celular o ajustar la ventana)
  useEffect(() => {
    const el = contenedorRef.current
    if (!el) return
    const observador = new ResizeObserver(([e]) =>
      setAncho(Math.min(ANCHO_HOJA, Math.floor(e.contentRect.width)))
    )
    observador.observe(el)
    return () => observador.disconnect()
  }, [contenedorRef])

  // Página que ocupa el centro de la vista
  const alDesplazar = () => {
    const el = contenedorRef.current
    if (!el) return
    const centro = el.getBoundingClientRect().top + el.clientHeight / 2
    const hojas = [...el.querySelectorAll('[data-hoja]')]
    const i = hojas.findIndex(h => h.getBoundingClientRect().bottom >= centro)
    avisos.current.onPagina((i < 0 ? hojas.length - 1 : i) + 1)
  }

  return (
    <div
      ref={contenedorRef}
      role='document'
      aria-label={titulo}
      // Con foco se puede bajar con el teclado
      tabIndex={0}
      onScroll={alDesplazar}
      className={cn(
        'absolute inset-0 overflow-auto px-3 pb-24 pt-3 outline-none sm:px-6 sm:pt-6',
        conFlechas && 'md:px-20'
      )}
    >
      <div className='mx-auto flex w-fit min-w-full flex-col items-center gap-4'>
        {ancho > 0
          ? paginas.map((pagina, i) => (
              <Hoja
                key={i}
                numero={i + 1}
                pagina={pagina}
                ancho={ancho * zoom}
                rotacion={rotacion}
                raiz={contenedorRef}
              />
            ))
          : null}
      </div>
    </div>
  )
}

function Hoja({
  numero,
  pagina,
  ancho,
  rotacion,
  raiz,
}: {
  numero: number
  pagina: PdfPagina
  ancho: number
  rotacion: number
  raiz: RefObject<HTMLDivElement | null>
}) {
  const hojaRef = useRef<HTMLDivElement>(null)
  const lienzoRef = useRef<HTMLDivElement>(null)
  const textoRef = useRef<HTMLDivElement>(null)
  const [cerca, setCerca] = useState(false)

  const rotation = (pagina.rotate + rotacion) % 360
  // La escala sale de la hoja sin rotar: al girarla no cambia de tamaño
  const escala =
    ancho / pagina.getViewport({ scale: 1, rotation: pagina.rotate }).width
  const vista = pagina.getViewport({ scale: escala, rotation })

  useEffect(() => {
    const el = hojaRef.current
    if (!el) return
    const observador = new IntersectionObserver(
      ([e]) => setCerca(e.isIntersecting),
      { root: raiz.current, rootMargin: '800px 0px' }
    )
    observador.observe(el)
    return () => observador.disconnect()
  }, [raiz])

  useEffect(() => {
    const lienzo = lienzoRef.current
    const texto = textoRef.current
    if (!cerca || !lienzo || !texto) return
    const viewport = pagina.getViewport({ scale: escala, rotation })
    const densidad = Math.min(
      window.devicePixelRatio || 1,
      2,
      Math.sqrt(PIXELES_MAX / (viewport.width * viewport.height))
    )
    // Lienzo nuevo en cada dibujo: el anterior se ve, estirado, hasta que
    // este termina, y así el zoom no parpadea
    const canvas = document.createElement('canvas')
    canvas.width = Math.floor(viewport.width * densidad)
    canvas.height = Math.floor(viewport.height * densidad)
    canvas.className = 'block h-full w-full'
    const tarea = pagina.render({
      canvas,
      viewport,
      transform: [densidad, 0, 0, densidad, 0, 0],
    })
    let capa: { cancel: () => void } | undefined
    let cancelado = false
    tarea.promise
      .then(async () => {
        if (cancelado) return
        lienzo.replaceChildren(canvas)
        const { TextLayer } = await cargarPdfJs()
        if (cancelado) return
        texto.replaceChildren()
        const nueva = new TextLayer({
          textContentSource: pagina.streamTextContent(),
          container: texto,
          viewport,
        })
        capa = nueva
        await nueva.render()
      })
      // Se cancela al cambiar de zoom o de archivo
      .catch(() => undefined)
    return () => {
      cancelado = true
      tarea.cancel()
      capa?.cancel()
    }
  }, [cerca, pagina, escala, rotation])

  // Lejos de la pantalla se suelta la memoria del lienzo
  useEffect(() => {
    if (cerca) return
    lienzoRef.current?.replaceChildren()
    textoRef.current?.replaceChildren()
  }, [cerca])

  return (
    <div
      ref={hojaRef}
      data-hoja={numero}
      className='relative flex-shrink-0 overflow-hidden rounded-sm bg-white shadow-lg shadow-slate-900/15 ring-1 ring-slate-900/10'
      style={
        {
          width: vista.width,
          height: vista.height,
          '--total-scale-factor': escala,
        } as React.CSSProperties
      }
    >
      <div ref={lienzoRef} aria-hidden className='h-full w-full' />
      <div ref={textoRef} className={estilos.texto} />
    </div>
  )
}
