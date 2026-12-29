/**
 * Ícono y color de cada fuente de pago en los avisos y modales de documentos
 * pendientes. "Compartido" = documentación final del cliente (boleta de
 * registro), que no pertenece a una fuente.
 */

import type { LucideIcon } from 'lucide-react'
import { FileText, Gift, Home, Landmark, Stamp } from 'lucide-react'

import {
  esCreditoHipotecario,
  esSubsidioCajaCompensacion,
  esSubsidioMiCasaYa,
} from '@/shared/constants/fuentes-pago.constants'

export const TIPO_COMPARTIDO = 'Compartido'

export function iconoDeFuente(tipo: string): LucideIcon {
  if (tipo === TIPO_COMPARTIDO) return Stamp
  if (esCreditoHipotecario(tipo)) return Landmark
  if (esSubsidioCajaCompensacion(tipo)) return Gift
  if (esSubsidioMiCasaYa(tipo)) return Home
  return FileText
}
