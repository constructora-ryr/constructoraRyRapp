/**
 * Abre el recibo de pago en una ventana, lista para imprimir o guardar como
 * PDF desde el navegador. Solo se puede llamar desde código cliente.
 */

import { obtenerEstadoCuenta } from '../../utils/estado-cuenta'
import type { AbonoParaDetalle } from '../abono-detalle-modal/useAbonoDetalle'
import {
  abrirDocumento,
  fuentesDeTitulos,
} from '../documento-imprimible/ventana'

import { construirReciboHtml } from './recibo-html'

export function generarYDescargarRecibo(
  abono: AbonoParaDetalle,
  emisor?: string
): Promise<void> {
  return abrirDocumento(async () =>
    construirReciboHtml({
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
  )
}
