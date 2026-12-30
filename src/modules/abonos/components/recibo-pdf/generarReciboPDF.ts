/**
 * Abre el recibo de pago en una ventana, lista para imprimir o guardar como
 * PDF desde el navegador. Solo se puede llamar desde código cliente.
 */

import { obtenerEstadoCuenta } from '../../utils/estado-cuenta'
import type { AbonoParaDetalle } from '../abono-detalle-modal/useAbonoDetalle'

import { construirReciboHtml } from './recibo-html'

/**
 * La ventana del recibo no carga los estilos de la app: se le pasa la misma
 * fuente de los títulos (Jakarta) con sus archivos ya descargados.
 */
function fuentesDeTitulos(): string {
  try {
    const familia = getComputedStyle(document.body)
      .getPropertyValue('--font-jakarta')
      .split(',')[0]
      .replace(/['"]/g, '')
      .trim()
    if (!familia) return ''
    const reglas: string[] = []
    for (const hoja of Array.from(document.styleSheets)) {
      const base = hoja.href ?? window.location.href
      for (const regla of Array.from(hoja.cssRules)) {
        if (!(regla instanceof CSSFontFaceRule)) continue
        const nombre = regla.style
          .getPropertyValue('font-family')
          .replace(/['"]/g, '')
          .trim()
        if (nombre !== familia) continue
        const css = regla.cssText
          .replace(/font-family:[^;]+;/, 'font-family: ReciboTitulos;')
          .replace(
            /url\((['"]?)([^'")]+)\1\)/g,
            (_, __, ruta: string) => `url("${new URL(ruta, base).href}")`
          )
        reglas.push(css)
      }
    }
    return reglas.join('\n')
  } catch {
    // Sin la fuente, el recibo usa la del sistema
    return ''
  }
}

export async function generarYDescargarRecibo(
  abono: AbonoParaDetalle,
  emisor?: string
): Promise<void> {
  const html = construirReciboHtml({
    abono,
    // Un recibo anulado no informa saldos
    estadoCuenta:
      abono.estado === 'Anulado'
        ? null
        : await obtenerEstadoCuenta(abono.negociacion.id),
    emisor,
    logoUrl: `${window.location.origin}/images/logo1.png`,
    fuentesCss: fuentesDeTitulos(),
    ahora: new Date(),
  })

  const url = URL.createObjectURL(
    new Blob([html], { type: 'text/html;charset=utf-8' })
  )
  const ventana = window.open(
    url,
    '_blank',
    'width=940,height=900,scrollbars=yes'
  )
  setTimeout(() => URL.revokeObjectURL(url), 30_000)
  if (!ventana)
    throw new Error('El navegador bloqueó la ventana del recibo. Permítela.')
}
