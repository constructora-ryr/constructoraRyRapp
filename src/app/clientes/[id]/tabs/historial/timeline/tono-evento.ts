/**
 * Colores, etiquetas y textos de los eventos del historial.
 */

import type { ColorEvento } from '@/modules/clientes/types/historial.types'

/** Fondo de la ficha del ícono */
const TONO_EVENTO: Record<ColorEvento, string> = {
  blue: 'bg-blue-600',
  green: 'bg-emerald-600',
  yellow: 'bg-amber-500',
  red: 'bg-[#c62828]',
  purple: 'bg-zinc-800 dark:bg-slate-600',
  amber: 'bg-amber-500',
  cyan: 'bg-sky-600',
  orange: 'bg-orange-600',
  gray: 'bg-slate-500',
}

export const tonoEvento = (color: ColorEvento | undefined) =>
  TONO_EVENTO[color ?? 'gray'] ?? TONO_EVENTO.gray

/** Etiqueta corta de la acción para la insignia */
export function etiquetaAccion(
  accion: string,
  esNota: boolean,
  esImportante: boolean
): string {
  if (esNota) return esImportante ? 'Nota importante' : 'Nota'
  const etiquetas: Record<string, string> = {
    CREATE: 'Creación',
    UPDATE: 'Cambio',
    DELETE: 'Eliminación',
    ANULAR: 'Anulación',
  }
  return etiquetas[accion] ?? accion
}

/** Color de la insignia de la acción */
export function colorAccion(
  accion: string,
  esNota: boolean,
  esImportante: boolean
): string {
  if (esNota)
    return esImportante
      ? 'bg-amber-200 text-amber-950 dark:bg-amber-500/30 dark:text-amber-100'
      : 'bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-200'
  if (accion === 'CREATE')
    return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200'
  if (accion === 'UPDATE')
    return 'bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-200'
  return 'bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-200'
}

/** "08:17 a. m." */
export const horaEvento = (fecha: string) =>
  new Date(fecha).toLocaleTimeString('es-CO', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })

/** Plural de una ráfaga por tipo: "6 documentos cargados" */
const PLURAL_RAFAGA: Partial<Record<string, string>> = {
  documento_subido: 'documentos cargados',
  documento_actualizado: 'documentos actualizados',
  documento_eliminado: 'documentos eliminados',
  abono_registrado: 'abonos registrados',
  abono_editado: 'abonos editados',
  abono_anulado: 'abonos anulados',
  cliente_actualizado: 'cambios en el cliente',
  negociacion_actualizada: 'cambios en la negociación',
  interes_registrado: 'intereses registrados',
  interes_actualizado: 'intereses actualizados',
}

export function tituloRafaga(tipo: string, titulo: string, total: number) {
  const plural = PLURAL_RAFAGA[tipo]
  return plural ? `${total} ${plural}` : `${titulo} · ${total} veces`
}

/**
 * "Recibo: RYR-007 · Valor: $58.000.000" → [{ etiqueta, valor }].
 * null si el texto no tiene esa forma (se muestra tal cual).
 */
export function partesDescripcion(
  texto: string | undefined
): { etiqueta: string; valor: string }[] | null {
  if (!texto) return null
  const partes = texto.split(' · ')
  if (partes.length < 2) return null
  const pares = partes.map(p => {
    const i = p.indexOf(': ')
    return i > 0 ? { etiqueta: p.slice(0, i), valor: p.slice(i + 2) } : null
  })
  return pares.every(Boolean)
    ? (pares as { etiqueta: string; valor: string }[])
    : null
}

/** Etiquetas que valen como resumen corto (en este orden) */
const PARTES_RESUMEN = ['Recibo', 'Valor', 'Monto', 'Vivienda asignada']

/**
 * Resumen de una línea para encabezados y listas: "RYR-2026-002 · $2.500.000"
 * cuando la descripción viene por partes; si no, el texto sin comillas.
 */
export function resumenCorto(descripcion: string | undefined): string {
  const partes = partesDescripcion(descripcion)
  if (partes) {
    const clave = partes.filter(p => PARTES_RESUMEN.includes(p.etiqueta))
    return (clave.length ? clave : partes.slice(0, 2))
      .map(p => p.valor)
      .join(' · ')
  }
  return (descripcion ?? '').replace(/^"(.*)"$/, '$1')
}

/** Nombre del módulo de origen del evento */
export const MODULO_EVENTO: Record<string, string> = {
  clientes: 'Cliente',
  intereses: 'Intereses',
  negociaciones: 'Negociación',
  abonos_historial: 'Abonos',
  documentos_cliente: 'Documentos',
  renuncias: 'Renuncias',
  notas: 'Nota manual',
}
