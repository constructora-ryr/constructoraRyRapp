/**
 * Salida que no se puede cancelar (cierre de sesión).
 *
 * Los formularios con datos sin guardar piden confirmación al salir
 * (beforeunload). Si el cierre de sesión dispara ese aviso y el usuario
 * pulsa "Cancelar", la sesión ya se cerró pero la página se queda: el
 * aviso de inactividad queda girando en "Cerrando sesión…" para siempre.
 * Por eso, al cerrar sesión se marca la salida y esos avisos no se muestran.
 */

let salidaForzada = false

export function marcarSalidaForzada() {
  salidaForzada = true
}

/** true si la página se va por un cierre de sesión: no pedir confirmación */
export function esSalidaForzada() {
  return salidaForzada
}
