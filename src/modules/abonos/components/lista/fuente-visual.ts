/**
 * Identidad visual de un abono, compartida por los listados y el visor de
 * detalle: color e ícono de la fuente e iniciales del cliente.
 */

import {
  Gift,
  HandCoins,
  KeyRound,
  Landmark,
  Wallet,
  type LucideIcon,
} from 'lucide-react'

import { type Tono } from '@/shared/components/detalle'

// ── Fuente de pago ───────────────────────────────────────────────────────────
export interface FuenteVisual {
  icon: LucideIcon
  /** Color sólido para segmentos de barra y puntos */
  solid: string
  /** Mismo matiz en suave, para la ficha del ícono en las listas */
  tono: Tono
}

const ICONO_FUENTE: Record<string, LucideIcon> = {
  'Cuota Inicial': Wallet,
  'Crédito Hipotecario': Landmark,
  'Subsidio Mi Casa Ya': Gift,
  'Subsidio Caja Compensación': Gift,
  'Crédito con la Constructora': HandCoins,
  Leasing: KeyRound,
}

const TONO_FUENTE: Record<string, Tono> = {
  'Cuota Inicial': 'verde',
  'Crédito Hipotecario': 'azul',
  'Subsidio Mi Casa Ya': 'violeta',
  'Subsidio Caja Compensación': 'rosa',
  'Crédito con la Constructora': 'ambar',
  Leasing: 'cian',
}

const SOLIDO_FUENTE: Record<string, string> = {
  'Cuota Inicial': 'bg-emerald-500',
  'Crédito Hipotecario': 'bg-blue-500',
  'Subsidio Mi Casa Ya': 'bg-violet-500',
  'Subsidio Caja Compensación': 'bg-pink-500',
  'Crédito con la Constructora': 'bg-amber-500',
  Leasing: 'bg-cyan-500',
}

export function fuenteVisual(tipo: string): FuenteVisual {
  return {
    icon: ICONO_FUENTE[tipo] ?? Wallet,
    solid: SOLIDO_FUENTE[tipo] ?? 'bg-emerald-500',
    tono: TONO_FUENTE[tipo] ?? 'gris',
  }
}

// ── Cliente ──────────────────────────────────────────────────────────────────
export const inicialesCliente = (c: { nombres: string; apellidos: string }) =>
  `${c.nombres.trim()[0] ?? ''}${c.apellidos.trim()[0] ?? ''}`.toUpperCase()
