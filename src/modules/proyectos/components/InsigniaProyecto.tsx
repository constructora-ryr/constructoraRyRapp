import {
  Archive,
  CheckCircle2,
  ClipboardList,
  Clock,
  HardHat,
  PauseCircle,
  type LucideIcon,
} from 'lucide-react'

import { InsigniaEstado } from '@/shared/components/list-page'

import type { Proyecto } from '../types'
import { formatearEstadoProyecto } from '../utils/estado.utils'

// Estado del proyecto → ícono + badge (alineado con las tarjetas de filtro)
const ESTADO: Record<
  string,
  { icon: LucideIcon; gradient: string; badge: string }
> = {
  en_proceso: {
    icon: Clock,
    gradient: 'from-blue-500 to-indigo-600',
    badge:
      'bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-500/10 dark:text-blue-300 dark:ring-blue-400/20',
  },
  en_construccion: {
    icon: HardHat,
    gradient: 'from-blue-500 to-indigo-600',
    badge:
      'bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-500/10 dark:text-blue-300 dark:ring-blue-400/20',
  },
  en_planificacion: {
    icon: ClipboardList,
    gradient: 'from-sky-500 to-blue-600',
    badge:
      'bg-sky-50 text-sky-700 ring-sky-600/20 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-400/20',
  },
  pausado: {
    icon: PauseCircle,
    gradient: 'from-rose-500 to-red-600',
    badge:
      'bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-400/20',
  },
  completado: {
    icon: CheckCircle2,
    gradient: 'from-violet-500 to-purple-600',
    badge:
      'bg-violet-50 text-violet-700 ring-violet-600/20 dark:bg-violet-500/10 dark:text-violet-300 dark:ring-violet-400/20',
  },
}

const ARCHIVADO = {
  icon: Archive,
  gradient: 'from-slate-500 to-slate-700',
  badge:
    'bg-slate-100 text-slate-600 ring-slate-500/20 dark:bg-slate-500/10 dark:text-slate-300 dark:ring-slate-400/20',
}

/** Estado del proyecto, igual en la lista y en el detalle */
export function InsigniaProyecto({
  proyecto: p,
  enMarca,
}: {
  proyecto: Pick<Proyecto, 'estado' | 'archivado'>
  /** Sobre el panel rojo del encabezado */
  enMarca?: boolean
}) {
  const cfg = p.archivado
    ? ARCHIVADO
    : (ESTADO[p.estado] ?? { ...ARCHIVADO, icon: Clock })
  return (
    <InsigniaEstado
      label={p.archivado ? 'Archivado' : formatearEstadoProyecto(p.estado)}
      icon={cfg.icon}
      gradient={cfg.gradient}
      badge={cfg.badge}
      enMarca={enMarca}
    />
  )
}
