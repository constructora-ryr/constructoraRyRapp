/**
 * El navegador guarda una referencia al archivo elegido, no una copia. Si se
 * mueve, se renombra o se modifica antes de subirlo, ya no puede leerlo y la
 * subida falla con un "Failed to fetch" que parece un problema de internet.
 */

export const MENSAJE_ARCHIVO_NO_LEGIBLE =
  'El archivo cambió de nombre, se movió o se modificó después de elegirlo. Quítalo y vuelve a seleccionarlo.'

const MENSAJE_SIN_CONEXION =
  'No se pudo conectar con el servidor. Revisa tu internet e intenta de nuevo.'

/** Llamar antes de subir: lanza un error claro si el archivo ya no se puede leer */
export async function asegurarArchivoLegible(archivo: Blob): Promise<void> {
  try {
    // Con un byte basta: el navegador compara el archivo con el que se eligió
    await archivo.slice(0, 1).arrayBuffer()
  } catch {
    throw new Error(MENSAJE_ARCHIVO_NO_LEGIBLE)
  }
}

/** Cambia el error de red del navegador (en inglés) por uno entendible */
export function mensajeErrorSubida(error: Error): string {
  return /failed to fetch|networkerror|load failed/i.test(error.message)
    ? MENSAJE_SIN_CONEXION
    : error.message
}
