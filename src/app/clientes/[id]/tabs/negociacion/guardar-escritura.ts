/** Marca la escritura de una vivienda, o corrige su fecha */
export async function guardarEscritura(datos: {
  vivienda_id: string | undefined
  /** null = firmada, pero no se sabe cuándo */
  fecha_escritura?: string | null
  solo_fecha?: boolean
  /** false = confirmar que todavía no se firma */
  escriturada?: false
}): Promise<void> {
  const res = await fetch('/api/viviendas/escriturar', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos),
  })
  if (!res.ok) {
    const data = await res.json().catch(() => null)
    throw new Error(data?.error ?? 'No se pudo guardar la escritura')
  }
}
