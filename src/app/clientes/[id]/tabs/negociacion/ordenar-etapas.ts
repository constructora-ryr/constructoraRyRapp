/**
 * Orden de las etapas: primero las hechas, de la más antigua a la más
 * reciente (una casa puede entregarse antes de terminar de pagarse), y luego
 * las pendientes en el orden recibido. Una hecha sin fecha conocida queda junto
 * a la etapa hecha que la precede.
 */
export interface DatosEtapa {
  hecha: boolean
  fecha: string | null
}

export function ordenarEtapas<T extends DatosEtapa>(etapas: T[]): T[] {
  let anterior = ''
  const hechas = etapas
    .filter(e => e.hecha)
    .map(etapa => {
      anterior = etapa.fecha?.substring(0, 10) ?? anterior
      return { etapa, dia: anterior }
    })
    .sort((a, b) => a.dia.localeCompare(b.dia))
    .map(e => e.etapa)
  return [...hechas, ...etapas.filter(e => !e.hecha)]
}
