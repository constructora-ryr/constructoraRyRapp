/** Registra, corrige o borra el día en que se firmó el acta de entrega de la casa */
export async function guardarEntrega(datos: {
  vivienda_id: string | undefined
  /** YYYY-MM-DD; null = borrar la fecha registrada */
  fecha: string | null
}): Promise<void> {
  const res = await fetch('/api/viviendas/entrega', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos),
  })
  if (!res.ok) {
    const data = await res.json().catch(() => null)
    throw new Error(data?.error ?? 'No se pudo guardar la entrega')
  }
}
