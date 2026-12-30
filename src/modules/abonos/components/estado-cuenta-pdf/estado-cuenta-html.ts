/**
 * Estado de cuenta en HTML, tamaño carta, de la misma familia que el recibo de
 * pago: cuánto debe, cuánto ha pagado, cómo se paga la casa, cuotas y todos
 * los pagos. Puede ocupar varias hojas. Función pura.
 */

import { formatDateCompact, formatDateForDisplay } from '@/lib/utils/date.utils'

import { documentoConTipo } from '../../utils/documento-cliente'
import { formatearNumeroRecibo } from '../../utils/formato-recibo'
import { montoEnLetras } from '../../utils/monto-en-letras'
import {
  EMPRESA,
  ESTILOS_DOCUMENTO,
  cop,
  esc,
  momentoEmision,
  monograma,
} from '../documento-imprimible/base'

import type { EstadoCuentaCliente } from './armar-estado-cuenta'

export interface OpcionesEstadoCuenta {
  datos: EstadoCuentaCliente
  emisor?: string
  logoUrl: string
  fuentesCss?: string
  ahora: Date
}

// La tabla .marco repite un margen arriba y abajo de cada hoja impresa: con
// @page sin margen el navegador no agrega su propio encabezado.
const ESTILOS = `
.hoja { display: block; }
.marco { width: 100%; border-collapse: collapse; }
.marco > thead td, .marco > tfoot td { height: 0; padding: 0; }
.marco > tbody > tr > td { padding: 0; }
.valor-panel { margin-top: 22px; min-height: 146px; }
.cuenta { margin-top: 20px; padding: 14px 22px 12px; }
.bloque { margin-top: 22px; }
footer { padding-top: 22px; }
.junto { break-inside: avoid; }
h2 { break-after: avoid; }
.cuenta { break-inside: avoid; }
.explica { margin-top: 10px; padding-top: 10px; border-top: 1px solid #e2e8f0; color: #334155; font-size: 13px; }
.explica strong { color: #18181b; }
.tabla { width: 100%; border-collapse: collapse; }
.tabla th { text-align: left; font-size: 13px; font-weight: 600; color: #475569; padding: 4px 12px 5px 0; border-bottom: 2px solid #18181b; }
.tabla td { padding: 6px 12px 6px 0; border-bottom: 1px solid #e2e8f0; vertical-align: top; overflow-wrap: anywhere; }
.tabla tr { break-inside: avoid; }
.tabla .n { text-align: right; white-space: nowrap; }
.tabla th:last-child, .tabla td:last-child { padding-right: 0; }
.tabla .f { white-space: nowrap; }
.tabla small { font-size: 13px; color: #475569; }
.tabla td.fuerte { font-weight: 600; }
.tabla tr.total td { border-bottom: 0; border-top: 2px solid #18181b; font-weight: 700; }
.apunte { margin-top: 8px; font-size: 13px; color: #334155; }
.atraso { color: #a81f22; font-weight: 600; }
footer .legal { font-size: 13px; color: #334155; }
footer { break-inside: avoid; }
@media print {
  .hoja { padding: 0 52px; min-height: 0; overflow: visible; }
  .marco > thead td { height: 40px; }
  .marco > tfoot td { height: 36px; }
}
`

function explicaciones(d: EstadoCuentaCliente): string {
  const notas: string[] = []
  if (d.saldoEntidades > 0)
    notas.push(
      d.saldoCliente > 0
        ? `Del saldo, <strong>${cop(d.saldoCliente)}</strong> los paga usted y <strong>${cop(d.saldoEntidades)}</strong> los giran las entidades (banco, caja o subsidio).`
        : `Todo el saldo lo giran las entidades (banco, caja o subsidio).`
    )
  const partes = [`${cop(d.valorVivienda)} de la vivienda`]
  if (d.intereses > 0)
    partes.push(
      `${cop(d.intereses)} de intereses del crédito con la constructora`
    )
  if (d.excedente >= 1)
    partes.push(`${cop(d.excedente)} de excedente a favor de usted`)
  if (partes.length > 1)
    notas.push(
      `El total a pagar incluye ${partes.slice(0, -1).join(', ')} y ${partes.at(-1)}.`
    )
  if (d.devolucion && d.devolucion.monto > 0)
    notas.push(
      `Ya se le devolvieron ${cop(d.devolucion.monto)} de excedente${d.devolucion.fecha ? ` el ${formatDateForDisplay(d.devolucion.fecha, { day: 'numeric' })}` : ''}.`
    )
  return notas.length
    ? `<div class="explica">${notas.map(n => `<p>${n}</p>`).join('')}</div>`
    : ''
}

function seccionCuotas(d: EstadoCuentaCliente): string {
  const c = d.cuotas
  if (!c) return ''
  const filas = c.lista
    .map(p => {
      const atrasada = p.estado_periodo === 'Atrasado'
      const parcial = p.deficit < p.valor_cuota
      return `<tr>
        <td class="f">${p.numero_cuota} de ${c.total}</td>
        <td class="f">${formatDateCompact(p.fecha_vencimiento)}</td>
        <td${atrasada ? ' class="atraso"' : ''}>${atrasada ? 'Atrasada' : 'Por vencer'}${parcial ? ', con abono parcial' : ''}</td>
        <td class="n">${cop(p.valor_cuota)}</td>
        <td class="n fuerte">${cop(p.deficit)}</td>
      </tr>`
    })
    .join('')
  return `<section class="bloque">
    <h2>Cuotas del crédito con la constructora</h2>
    <p>${c.pagadas} de ${c.total} cuotas pagadas${c.atrasadas > 0 ? `. <span class="atraso">${c.atrasadas === 1 ? '1 cuota atrasada' : `${c.atrasadas} cuotas atrasadas`} por ${cop(c.valorAtrasado)}</span>` : c.lista.length ? ', al día' : ''}.</p>
    ${
      filas
        ? `<table class="tabla" style="margin-top:6px">
      <thead><tr><th>Cuota</th><th>Vence</th><th>Estado</th><th class="n">Valor</th><th class="n">Falta</th></tr></thead>
      <tbody>${filas}</tbody>
    </table>`
        : ''
    }
    ${c.restantes > 0 ? `<p class="apunte">${c.restantes === 1 ? 'Queda 1 cuota más' : `Quedan ${c.restantes} cuotas más`} después de estas.</p>` : ''}
    ${c.atrasadas > 0 ? '<p class="apunte">Los valores atrasados no incluyen intereses de mora.</p>' : ''}
  </section>`
}

function seccionPagos(d: EstadoCuentaCliente): string {
  if (!d.pagos.length)
    return `<section class="bloque"><h2>Pagos recibidos</h2><p>Todavía no hay pagos registrados.</p></section>`
  const filas = d.pagos
    .map(
      p => `<tr>
        <td class="f">${formatDateCompact(p.fecha_abono)}</td>
        <td class="f">${esc(formatearNumeroRecibo(p.numero_recibo))}</td>
        <td>${esc(p.concepto)}</td>
        <td>${esc(p.metodo_pago)}${p.numero_referencia ? `<small>, ref. ${esc(p.numero_referencia)}</small>` : ''}</td>
        <td class="n fuerte">${cop(p.monto)}</td>
      </tr>`
    )
    .join('')
  return `<section class="bloque">
    <h2>Pagos recibidos</h2>
    <table class="tabla">
      <thead><tr><th>Fecha</th><th>Recibo</th><th>Concepto</th><th>Método</th><th class="n">Valor</th></tr></thead>
      <tbody>${filas}
        <tr class="total"><td colspan="4">Total de ${d.pagos.length === 1 ? '1 pago' : `${d.pagos.length} pagos`}</td><td class="n">${cop(d.totalPagos)}</td></tr>
      </tbody>
    </table>
    ${d.mora > 0 ? `<p class="apunte">De ese total, ${cop(d.mora)} fueron intereses de mora, que no bajan el saldo de la vivienda.</p>` : ''}
    ${d.deMas > 0 ? `<p class="apunte">De ese total, ${cop(d.deMas)} se recibieron por encima de lo pactado y no cuentan como abono.</p>` : ''}
  </section>`
}

export function construirEstadoCuentaHtml({
  datos: d,
  emisor,
  logoUrl,
  fuentesCss = '',
  ahora,
}: OpcionesEstadoCuenta): string {
  const { hoy, hora } = momentoEmision(ahora)
  const { cuenta } = d
  const pagada = cuenta.saldo === 0

  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=880" />
<title>Estado de cuenta, ${esc(d.cliente.nombre)}, ${esc(d.casa)}, ${hoy}</title>
<style>
${fuentesCss}
${ESTILOS_DOCUMENTO}
${ESTILOS}
</style>
</head>
<body>
<div class="herramientas">
  <button class="sec" onclick="window.close()">Cerrar</button>
  <button onclick="window.print()">Imprimir o guardar PDF</button>
</div>

<main class="hoja">
<table class="marco" role="presentation">
<thead><tr><td></td></tr></thead>
<tfoot><tr><td></td></tr></tfoot>
<tbody><tr><td>
  <header>
    <img class="logo" src="${esc(logoUrl)}" alt="Constructora RyR Ltda." />
    <div class="num">
      <h1>Estado de cuenta</h1>
      <p>Al ${hoy}, ${hora}</p>
    </div>
  </header>

  <section class="valor-panel">
    <div class="rojo">${monograma}</div>
    <div class="filo"></div>
    <div class="monto">
      <span class="et">${pagada ? 'Vivienda pagada por completo' : 'Saldo pendiente'}</span>
      <span class="valor">${cop(pagada ? cuenta.abonado : cuenta.saldo)}</span>
      <span class="letras">${montoEnLetras(pagada ? cuenta.abonado : cuenta.saldo)}</span>
    </div>
    <div class="quien">
      <span>Cliente</span>
      <strong>${esc(d.cliente.nombre)}</strong>
      <span>${esc(documentoConTipo(d.cliente.tipoDocumento, d.cliente.documento))}</span>
      <span>${esc(d.casa)}${d.proyecto ? `<br />${esc(d.proyecto)}` : ''}</span>
    </div>
  </section>

  <section class="cuenta">
    <h2>Resumen</h2>
    <dl class="cifras">
      <div><dt>Total a pagar</dt><dd>${cop(cuenta.total)}</dd></div>
      <div><dt>Abonado</dt><dd class="ok">${cop(cuenta.abonado)}</dd></div>
      <div><dt>Saldo</dt><dd class="${pagada ? 'ok' : 'debe'}">${cop(cuenta.saldo)}</dd></div>
    </dl>
    <div class="barra"><i class="${pagada ? 'ok' : ''}" style="width:${cuenta.porcentaje}%"></i></div>
    <p class="avance">${cuenta.porcentaje}% pagado</p>
    ${explicaciones(d)}
  </section>

  <section class="bloque junto">
    <h2>Cierre financiero</h2>
    <table class="tabla">
      <thead><tr><th>Forma de pago</th><th class="n">Pactado</th><th class="n">Recibido</th><th class="n">Falta</th></tr></thead>
      <tbody>${d.fuentes
        .map(
          f =>
            `<tr><td class="fuerte">${esc(f.nombre)}</td><td class="n">${cop(f.pactado)}</td><td class="n">${cop(f.recibido)}</td><td class="n fuerte ${f.falta > 0 ? 'debe' : 'ok'}">${f.falta > 0 ? cop(f.falta) : 'Completa'}</td></tr>`
        )
        .join('')}</tbody>
    </table>
  </section>

  ${seccionCuotas(d)}
  ${seccionPagos(d)}

  <footer>
    <div class="emision">
      <p>${EMPRESA}</p>
      ${emisor ? `<p style="text-align:right">Emitido por<br />${esc(emisor)}</p>` : ''}
    </div>
    <p class="legal"><strong>Este documento es un estado de cuenta. No es una factura ni un paz y salvo.</strong><br />Muestra los pagos registrados y el saldo en la fecha y hora de emisión. Si encuentra alguna diferencia, comuníquese con nosotros.</p>
  </footer>
</td></tr></tbody>
</table>
</main>

<script>
  // Si se pasa por poco de una hoja, se reduce para que quepa completo
  window.addEventListener('load', function () {
    var hoja = document.querySelector('.hoja')
    var alto = hoja ? hoja.scrollHeight : 0
    if (alto > 1046 && alto <= 1220) hoja.style.zoom = String(1046 / alto)
  })
</script>
</body>
</html>`
}
