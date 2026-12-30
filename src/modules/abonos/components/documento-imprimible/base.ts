/**
 * Piezas comunes de los documentos que se le entregan al cliente (recibo de
 * pago y estado de cuenta): estilos con la identidad del logo, datos de la
 * empresa y formatos. Son HTML tamaño carta; ventana.ts los abre.
 */

import { PIEZAS_MONOGRAMA } from '@/components/marca/monograma-piezas'

export const esc = (s: string | null | undefined): string =>
  (s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

export const cop = (n: number): string =>
  `$${Math.round(n).toLocaleString('es-CO', { maximumFractionDigits: 0 })}`

export const fila = (
  etiqueta: string,
  valor: string | null | undefined
): string =>
  valor
    ? `<div class="fila"><dt>${etiqueta}</dt><dd>${esc(valor)}</dd></div>`
    : ''

export const monograma = `<svg class="mono" viewBox="461 0 1038 1116" aria-hidden="true">${PIEZAS_MONOGRAMA.map(
  p => `<path d="${p.d}"/>`
).join('')}</svg>`

export const EMPRESA =
  '<strong>Constructora RyR Ltda.</strong> NIT 805.023.664<br />318 494 6116<br />constructoraryrltda@hotmail.com'

/** Día y hora exacta (con segundos) de emisión en Colombia */
export function momentoEmision(ahora: Date): { hoy: string; hora: string } {
  const zona = { timeZone: 'America/Bogota' } as const
  return {
    hoy: ahora.toLocaleDateString('es-CO', {
      ...zona,
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }),
    hora: ahora.toLocaleTimeString('es-CO', {
      ...zona,
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
    }),
  }
}

export const ESTILOS_DOCUMENTO = `@page { size: letter; margin: 0; }
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { background: #e2e8f0; color: #18181b; font: 14px/1.45 'Segoe UI', 'Helvetica Neue', Helvetica, Arial, sans-serif; display: flex; flex-direction: column; align-items: center; padding: 20px 16px 48px; font-variant-numeric: tabular-nums; }
h1, h2, .valor, .cifras dd, .quien strong { font-family: ReciboTitulos, 'Segoe UI', 'Helvetica Neue', Helvetica, Arial, sans-serif; letter-spacing: -0.02em; word-spacing: 0.08em; }

.herramientas { width: 816px; display: flex; justify-content: flex-end; gap: 8px; margin-bottom: 16px; }
.herramientas button { height: 40px; padding: 0 18px; border-radius: 8px; border: 0; font: 600 14px/1 inherit; font-family: inherit; cursor: pointer; background: #c62828; color: #fff; }
.herramientas button:hover { background: #a81f22; }
.herramientas button.sec { background: #fff; color: #334155; border: 1px solid #cbd5e1; }
.herramientas button.sec:hover { background: #f8fafc; }
.herramientas button:focus-visible { outline: 2px solid #18181b; outline-offset: 2px; }

.hoja { position: relative; width: 816px; min-height: 1050px; background: #fff; display: flex; flex-direction: column; padding: 44px 52px 34px; overflow: hidden; box-shadow: 0 10px 40px rgba(15,23,42,.16); }

header { display: flex; justify-content: space-between; align-items: center; gap: 24px; }
.logo { height: 50px; display: block; }
header .num { text-align: right; }
header h1 { font-size: 24px; font-weight: 800; line-height: 1.15; }
header p { color: #475569; font-size: 14px; }

.valor-panel { position: relative; display: grid; grid-template-columns: 1.55fr 1fr; margin-top: 30px; min-height: 166px; border-radius: 14px; overflow: hidden; border: 1px solid #cbd5e1; }
.valor-panel .rojo { position: absolute; inset: 0 calc(39.2% - 22px) 0 0; background: linear-gradient(135deg, #d42f2f, #c62828 55%, #8e1620); clip-path: polygon(0 0, 100% 0, calc(100% - 46px) 100%, 0 100%); overflow: hidden; }
.valor-panel .filo { position: absolute; inset: 0 calc(39.2% - 34px) 0 0; background: #18181b; clip-path: polygon(calc(100% - 9px) 0, 100% 0, calc(100% - 46px) 100%, calc(100% - 55px) 100%); }
.mono { position: absolute; right: -6px; top: -20px; height: 150%; fill: #7d0f18; opacity: .38; }
.monto { position: relative; padding: 24px 64px 22px 26px; color: #fff; display: flex; flex-direction: column; justify-content: center; }
.monto .et { font-size: 14px; font-weight: 600; }
.valor { font-size: 42px; font-weight: 800; line-height: 1.15; white-space: nowrap; }
.letras { font-size: 14px; line-height: 1.35; margin-top: 4px; }
.quien { position: relative; padding: 22px 22px 22px 42px; display: flex; flex-direction: column; justify-content: center; }
.quien span { font-size: 13px; color: #475569; }
.quien strong { font-size: 18px; font-weight: 700; line-height: 1.25; margin: 2px 0; overflow-wrap: anywhere; }

.datos { display: grid; grid-template-columns: 1fr 1fr; gap: 0 40px; margin-top: 30px; }
h2 { font-size: 16px; font-weight: 700; margin-bottom: 6px; }
.fila { display: flex; justify-content: space-between; align-items: baseline; gap: 16px; padding: 8px 0; border-bottom: 1px solid #e2e8f0; }
.fila:last-child { border-bottom: 0; }
.fila dt { color: #475569; white-space: nowrap; }
.fila dd { font-weight: 600; text-align: right; overflow-wrap: anywhere; min-width: 0; }

.cuenta { margin-top: 26px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 14px; padding: 18px 22px 16px; }
.cuenta h2 span { font-weight: 500; font-size: 14px; color: #475569; letter-spacing: 0; }
.cifras { display: grid; grid-template-columns: 1fr 1fr 1fr; margin-top: 8px; }
.cifras > div + div { border-left: 1px solid #cbd5e1; padding-left: 22px; }
.cifras dt { font-size: 13px; color: #475569; }
.cifras dd { font-size: 20px; font-weight: 700; }
.ok { color: #047857; } .debe { color: #b45309; }
.barra { height: 7px; border-radius: 4px; background: #e2e8f0; overflow: hidden; margin-top: 14px; }
.barra i { display: block; height: 100%; background: #f59e0b; border-radius: 4px; } .barra i.ok { background: #059669; }
.avance { font-size: 13px; font-weight: 600; color: #334155; margin-top: 6px; }

.nota { margin-top: 24px; } .nota p { color: #334155; white-space: pre-line; overflow-wrap: anywhere; }

.anulado { margin-top: 22px; border: 2px solid #c62828; border-radius: 14px; padding: 14px 20px 8px; }
.anulado h2 { color: #a81f22; }
.es-anulado .rojo { background: #52525b; } .es-anulado .mono { fill: #27272a; } .es-anulado .valor { text-decoration: line-through; text-decoration-thickness: 3px; }
.sello { position: absolute; left: 50%; top: 56%; transform: translate(-50%, -50%) rotate(-28deg); font: 800 120px/1 ReciboTitulos, Arial, sans-serif; color: #c62828; opacity: .1; letter-spacing: .04em; pointer-events: none; }

footer { margin-top: auto; padding-top: 32px; font-size: 12px; line-height: 1.5; color: #475569; }
footer .emision { display: flex; justify-content: space-between; gap: 24px; border-top: 1px solid #cbd5e1; padding-top: 12px; }
footer strong { color: #18181b; }
footer .legal { margin-top: 8px; }

@media print {
  body { background: #fff; padding: 0; display: block; }
  .herramientas { display: none; }
  .hoja { box-shadow: none; width: 100%; }
}
`
