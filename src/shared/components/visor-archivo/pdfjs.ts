/**
 * Carga pdf.js desde public/pdfjs solo cuando se abre un PDF. No pasa por el
 * empaquetador: su versión compilada no es compatible con webpack en desarrollo.
 * Aquí solo están los tipos de lo que usa el visor.
 */

export interface PdfViewport {
  width: number
  height: number
  scale: number
}

export interface PdfTarea {
  promise: Promise<void>
  cancel: () => void
}

export interface PdfPagina {
  getViewport: (p: { scale: number; rotation?: number }) => PdfViewport
  render: (p: {
    canvas: HTMLCanvasElement
    viewport: PdfViewport
    transform?: number[]
  }) => PdfTarea
  streamTextContent: () => ReadableStream
  rotate: number
}

export interface PdfDocumento {
  numPages: number
  getPage: (n: number) => Promise<PdfPagina>
}

interface PdfJs {
  GlobalWorkerOptions: { workerSrc: string }
  getDocument: (p: { url: string; wasmUrl: string }) => {
    promise: Promise<PdfDocumento>
    destroy: () => Promise<void>
  }
  TextLayer: new (p: {
    textContentSource: ReadableStream
    container: HTMLElement
    viewport: PdfViewport
  }) => { render: () => Promise<void>; cancel: () => void }
}

const BASE = '/pdfjs'
let carga: Promise<PdfJs> | null = null

export function cargarPdfJs(): Promise<PdfJs> {
  carga ??= import(
    /* webpackIgnore: true */ /* turbopackIgnore: true */
    // @ts-expect-error: archivo público, sin tipos
    '/pdfjs/pdf.min.js'
  )
    .then((modulo: PdfJs) => {
      modulo.GlobalWorkerOptions.workerSrc = `${BASE}/pdf.worker.min.js`
      return modulo
    })
    .catch(e => {
      carga = null
      throw e
    })
  return carga
}

export const WASM_URL = `${BASE}/wasm/`

/** El archivo no existe en Storage (400/404): no sirve intentar de otra forma */
export const esArchivoInexistente = (e: unknown) => {
  const status = (e as { status?: number } | null)?.status
  return status === 400 || status === 404
}
