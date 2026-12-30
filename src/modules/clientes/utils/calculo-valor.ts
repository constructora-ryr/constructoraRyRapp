/**
 * De dónde sale lo que paga el cliente, término a término:
 * valor base + gastos + recargo − descuento = total (+ intereses).
 */

export interface TerminoValor {
  id:
    | 'base'
    | 'gastos'
    | 'esquinera'
    | 'descuento'
    | 'ajuste'
    | 'total'
    | 'intereses'
    | 'totalConIntereses'
  signo: '' | '+' | '−' | '='
  /** Siempre positivo: el signo va aparte */
  valor: number
}

export function terminosDelValor({
  valorBase,
  gastosNotariales,
  recargoEsquinera,
  descuento,
  valorTotalPagar,
  intereses,
}: {
  valorBase: number
  gastosNotariales: number
  recargoEsquinera: number
  descuento: number
  valorTotalPagar: number
  intereses: number
}): TerminoValor[] {
  const terminos: TerminoValor[] = []
  // La casa pudo cambiar de precio después de negociarla: la diferencia se
  // muestra, para que la cuenta siempre dé
  const ajuste =
    valorTotalPagar -
    (valorBase + gastosNotariales + recargoEsquinera - descuento)
  const hayCuenta =
    gastosNotariales > 0 ||
    recargoEsquinera > 0 ||
    descuento > 0 ||
    Math.abs(ajuste) >= 1

  if (hayCuenta) {
    terminos.push({ id: 'base', signo: '', valor: valorBase })
    if (gastosNotariales > 0)
      terminos.push({ id: 'gastos', signo: '+', valor: gastosNotariales })
    if (recargoEsquinera > 0)
      terminos.push({ id: 'esquinera', signo: '+', valor: recargoEsquinera })
    if (descuento > 0)
      terminos.push({ id: 'descuento', signo: '−', valor: descuento })
    if (Math.abs(ajuste) >= 1)
      terminos.push({
        id: 'ajuste',
        signo: ajuste > 0 ? '+' : '−',
        valor: Math.abs(ajuste),
      })
  }
  terminos.push({
    id: 'total',
    signo: hayCuenta ? '=' : '',
    valor: valorTotalPagar,
  })
  if (intereses > 0) {
    terminos.push({ id: 'intereses', signo: '+', valor: intereses })
    terminos.push({
      id: 'totalConIntereses',
      signo: '=',
      valor: valorTotalPagar + intereses,
    })
  }
  return terminos
}

/**
 * % que representa el descuento sobre el valor antes de descontarlo. No se usa
 * negociaciones.porcentaje_descuento: el trigger suma el descuento a un valor
 * negociado que ya lo incluye y da un % menor.
 */
export function porcentajeDescuento(
  descuento: number,
  valorTotalPagar: number
): number {
  const antes = valorTotalPagar + descuento
  return descuento > 0 && antes > 0 ? (descuento / antes) * 100 : 0
}
