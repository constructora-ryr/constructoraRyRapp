/**
 * Abre un documento HTML en una ventana, listo para imprimir o guardar como
 * PDF desde el navegador. Solo se puede llamar desde código cliente.
 */

/**
 * La ventana del documento no carga los estilos de la app: se le pasa la misma
 * fuente de los títulos (Jakarta) con sus archivos ya descargados.
 */
export function fuentesDeTitulos(): string {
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
    // Sin la fuente, el documento usa la del sistema
    return ''
  }
}

/**
 * La ventana se abre enseguida, con el clic, y el documento entra cuando está
 * listo: si se abriera después de consultar, el navegador podría bloquearla.
 */
export async function abrirDocumento(
  construir: () => Promise<string>
): Promise<void> {
  const ventana = window.open(
    'about:blank',
    '_blank',
    'width=940,height=900,scrollbars=yes'
  )
  if (!ventana)
    throw new Error(
      'El navegador bloqueó la ventana. Permítela e intenta de nuevo.'
    )
  ventana.document.title = 'Preparando el documento'
  ventana.document.body.style.cssText =
    'font:16px system-ui,sans-serif;color:#334155;text-align:center;padding-top:30vh'
  ventana.document.body.textContent = 'Preparando el documento…'

  try {
    const html = await construir()
    const url = URL.createObjectURL(
      new Blob([html], { type: 'text/html;charset=utf-8' })
    )
    ventana.location.replace(url)
    setTimeout(() => URL.revokeObjectURL(url), 30_000)
  } catch (err) {
    ventana.close()
    throw err
  }
}
