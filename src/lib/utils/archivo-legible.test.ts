import { describe, expect, it } from 'vitest'

import {
  asegurarArchivoLegible,
  mensajeErrorSubida,
  MENSAJE_ARCHIVO_NO_LEGIBLE,
} from './archivo-legible'

describe('asegurarArchivoLegible', () => {
  it('deja pasar un archivo que se puede leer', async () => {
    await expect(
      asegurarArchivoLegible(new Blob(['contenido']))
    ).resolves.toBeUndefined()
  })

  it('explica qué pasó si el archivo se renombró después de elegirlo', async () => {
    const renombrado = {
      slice: () => ({
        arrayBuffer: () =>
          Promise.reject(new DOMException('not found', 'NotFoundError')),
      }),
    } as unknown as Blob
    await expect(asegurarArchivoLegible(renombrado)).rejects.toThrow(
      MENSAJE_ARCHIVO_NO_LEGIBLE
    )
  })
})

describe('mensajeErrorSubida', () => {
  it('traduce la falta de conexión y respeta los demás mensajes', () => {
    expect(mensajeErrorSubida(new Error('Failed to fetch'))).toContain(
      'internet'
    )
    expect(mensajeErrorSubida(new Error('Archivo muy pesado'))).toBe(
      'Archivo muy pesado'
    )
  })
})
