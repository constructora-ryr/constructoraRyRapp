/**
 * Recibo de pago en HTML, tamaño carta, con la identidad del logo: panel rojo
 * con corte diagonal para el valor, y el resto en blanco para que se lea y se
 * imprima bien. Función pura: generarReciboPDF lo abre en una ventana.
 */

import { formatDateForDisplay } from '@/lib/utils/date.utils'

import { documentoConTipo } from '../../utils/documento-cliente'
import type { EstadoCuenta } from '../../utils/estado-cuenta'
import { formatearNumeroRecibo } from '../../utils/formato-recibo'
import { montoEnLetras } from '../../utils/monto-en-letras'
import type { AbonoParaDetalle } from '../abono-detalle-modal/useAbonoDetalle'
import {
  EMPRESA,
  ESTILOS_DOCUMENTO,
  cop,
  esc,
  fila,
  momentoEmision,
  monograma,
} from '../documento-imprimible/base'

export interface DatosRecibo {
  abono: AbonoParaDetalle
  /** null = no se muestra (p. ej. recibo anulado) */
  estadoCuenta: EstadoCuenta | null
  /** Quien emite el recibo */
  emisor?: string
  logoUrl: string
  /** Reglas @font-face de la app para los títulos */
  fuentesCss?: string
  /** Momento de emisión */
  ahora: Date
}

function seccionCuenta(cuenta: EstadoCuenta, fecha: string): string {
  const alDia = cuenta.saldo === 0
  return `
    <section class="cuenta">
      <h2>Estado de cuenta <span>al ${fecha}</span></h2>
      <dl class="cifras">
        <div><dt>Total a pagar</dt><dd>${cop(cuenta.total)}</dd></div>
        <div><dt>Abonado</dt><dd class="ok">${cop(cuenta.abonado)}</dd></div>
        <div><dt>Saldo</dt><dd class="${alDia ? 'ok' : 'debe'}">${cop(cuenta.saldo)}</dd></div>
      </dl>
      <div class="barra"><i class="${alDia ? 'ok' : ''}" style="width:${cuenta.porcentaje}%"></i></div>
      <p class="avance">${alDia ? 'Pagada por completo' : `${cuenta.porcentaje}% pagado`}</p>
    </section>`
}

export function construirReciboHtml({
  abono,
  estadoCuenta,
  emisor,
  logoUrl,
  fuentesCss = '',
  ahora,
}: DatosRecibo): string {
  const anulado = abono.estado === 'Anulado'
  const numero = formatearNumeroRecibo(abono.numero_recibo)
  const cliente = `${abono.cliente.nombres} ${abono.cliente.apellidos}`.trim()
  const manzana = abono.vivienda.manzana.identificador
  const casa = `${manzana ? `Manzana ${manzana}, ` : ''}Casa ${abono.vivienda.numero}`
  const { hoy, hora } = momentoEmision(ahora)
  const dia = { day: 'numeric' } as const

  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=880" />
<title>${esc(numero)}, recibo de pago de Constructora RyR</title>
<style>
${fuentesCss}
${ESTILOS_DOCUMENTO}</style>
</head>
<body>
<div class="herramientas">
  <button class="sec" onclick="window.close()">Cerrar</button>
  <button onclick="window.print()">Imprimir o guardar PDF</button>
</div>

<main class="hoja${anulado ? ' es-anulado' : ''}">
  ${anulado ? '<div class="sello" aria-hidden="true">ANULADO</div>' : ''}
  <header>
    <img class="logo" src="${esc(logoUrl)}" alt="Constructora RyR Ltda." />
    <div class="num">
      <p>${anulado ? 'Recibo de pago anulado' : 'Recibo de pago'}</p>
      <h1>${esc(numero)}</h1>
    </div>
  </header>

  <section class="valor-panel">
    <div class="rojo">${monograma}</div>
    <div class="filo"></div>
    <div class="monto">
      <span class="et">${anulado ? 'Valor anulado' : 'Valor recibido'}</span>
      <span class="valor">${cop(abono.monto)}</span>
      <span class="letras">${montoEnLetras(abono.monto)}</span>
    </div>
    <div class="quien">
      <span>Recibido de</span>
      <strong>${esc(cliente)}</strong>
      <span>${esc(documentoConTipo(abono.cliente.tipo_documento, abono.cliente.numero_documento))}</span>
    </div>
  </section>

  ${
    anulado
      ? `<section class="anulado">
    <h2>Este recibo fue anulado y no sirve como comprobante de pago</h2>
    <dl>
      ${fila('Motivo', abono.motivo_categoria)}
      ${fila('Detalle', abono.motivo_detalle)}
      ${fila('Anulado por', abono.anulado_por_nombre)}
      ${fila('Fecha de anulación', formatDateForDisplay(abono.fecha_anulacion ?? '', dia))}
    </dl>
  </section>`
      : ''
  }

  <div class="datos">
    <section>
      <h2>Pago</h2>
      <dl>
        ${fila('Concepto', abono.fuente_pago.tipo)}
        ${fila('Entidad', abono.fuente_pago.entidad)}
        ${fila('Fecha de pago', formatDateForDisplay(abono.fecha_abono, dia))}
        ${fila('Método', abono.metodo_pago)}
        ${fila('Referencia', abono.numero_referencia)}
      </dl>
    </section>
    <section>
      <h2>Vivienda</h2>
      <dl>
        ${fila('Proyecto', abono.proyecto.nombre)}
        ${fila('Casa', casa)}
      </dl>
    </section>
  </div>

  ${estadoCuenta ? seccionCuenta(estadoCuenta, hoy) : ''}

  ${abono.notas ? `<section class="nota"><h2>Observaciones</h2><p>${esc(abono.notas)}</p></section>` : ''}

  <footer>
    <div class="emision">
      <p>${EMPRESA}</p>
      <p style="text-align:right">Emitido el ${hoy}, ${hora}${emisor ? `<br />por ${esc(emisor)}` : ''}</p>
    </div>
    <p class="legal">Comprobante generado por el sistema de Constructora RyR, no requiere firma. No es una factura electrónica de venta.</p>
  </footer>
</main>

<script>
  // Con notas muy largas, se reduce para que quepa en una sola hoja
  window.addEventListener('load', function () {
    var hoja = document.querySelector('.hoja')
    if (hoja && hoja.scrollHeight > 1055) hoja.style.zoom = String(1050 / hoja.scrollHeight)
  })
</script>
</body>
</html>`
}
