/**
 * 🎯 BADGE DE ESTADO DE PROCESO
 *
 * Muestra el estado del paso del proceso del cual proviene un documento.
 * Ayuda a distinguir entre documentos de pasos completados vs en proceso.
 */

'use client'

import { CheckCircle2, Clock, Upload } from 'lucide-react'

interface BadgeEstadoProcesoProps {
  estadoPaso: 'Pendiente' | 'En Proceso' | 'Completado' | 'Omitido'
  className?: string
}

export function BadgeEstadoProceso({
  estadoPaso,
  className = '',
}: BadgeEstadoProcesoProps) {
  const configs = {
    Completado: {
      color: 'text-emerald-700 dark:text-emerald-400',
      icon: CheckCircle2,
      label: 'Completado',
    },
    'En Proceso': {
      color: 'text-amber-800 dark:text-amber-300',
      icon: Clock,
      label: 'En proceso',
    },
    Pendiente: {
      color: 'text-slate-600 dark:text-slate-300',
      icon: Upload,
      label: 'Pendiente',
    },
    Omitido: {
      color: 'text-slate-500 dark:text-slate-400',
      icon: Upload,
      label: 'Omitido',
    },
  }

  const config = configs[estadoPaso]
  const Icon = config.icon

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-sm font-medium ${config.color} ${className} `}
      title={`Paso ${config.label.toLowerCase()}`}
    >
      <Icon className='h-4 w-4' />
      {config.label}
    </span>
  )
}
