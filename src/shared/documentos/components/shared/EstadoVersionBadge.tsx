'use client'

/**
 * Componente de Badge y Alerta para Estados de Versión
 * Muestra indicadores visuales de: Válida, Errónea, Obsoleta, Supersedida
 */

import { AlertTriangle, CheckCircle, Package, XCircle } from 'lucide-react'

import type { EstadoVersion } from '@/shared/documentos/types/documento.types'

// ============================================================================
// BADGE COMPONENT
// ============================================================================

export interface EstadoVersionBadgeProps {
  estado: EstadoVersion
  size?: 'sm' | 'md' | 'lg'
  showIcon?: boolean
}

export function EstadoVersionBadge({
  estado,
  size = 'md',
  showIcon = true,
}: EstadoVersionBadgeProps) {
  const getConfig = () => {
    switch (estado) {
      case 'valida':
        return {
          label: 'Válida',
          icon: CheckCircle,
          className: 'text-emerald-700 dark:text-emerald-400',
        }
      case 'erronea':
        return {
          label: 'Errónea',
          icon: XCircle,
          className: 'text-[#c62828] dark:text-red-400',
        }
      case 'obsoleta':
        return {
          label: 'Obsoleta',
          icon: Package,
          className: 'text-slate-600 dark:text-slate-300',
        }
      case 'supersedida':
        return {
          label: 'Supersedida',
          icon: AlertTriangle,
          className: 'text-amber-800 dark:text-amber-300',
        }
      default:
        return {
          label: 'Desconocido',
          icon: AlertTriangle,
          className: 'text-slate-600 dark:text-slate-300',
        }
    }
  }

  const config = getConfig()
  const Icon = config.icon

  const sizeClasses = {
    sm: 'text-sm gap-1',
    md: 'text-sm gap-1.5',
    lg: 'text-base gap-2',
  }

  const iconSizes = {
    sm: 12,
    md: 14,
    lg: 16,
  }

  return (
    <span
      className={`inline-flex items-center ${sizeClasses[size]} font-semibold ${config.className}`}
    >
      {showIcon && <Icon size={iconSizes[size]} />}
      {config.label}
    </span>
  )
}

// ============================================================================
// ALERT COMPONENT
// ============================================================================

export interface EstadoVersionAlertProps {
  estado: EstadoVersion
  motivo?: string | null
  versionCorrectaId?: string | null
  onVerVersionCorrecta?: () => void
}

export function EstadoVersionAlert({
  estado,
  motivo,
  versionCorrectaId,
  onVerVersionCorrecta,
}: EstadoVersionAlertProps) {
  // No mostrar alert para versiones válidas
  if (estado === 'valida') return null

  const getConfig = () => {
    switch (estado) {
      case 'erronea':
        return {
          title: 'Versión errónea',
          description:
            'Esta versión contiene información incorrecta y no debe ser utilizada.',
          icon: XCircle,
          className:
            'bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800',
          iconColor: 'text-red-600 dark:text-red-500',
          textColor: 'text-red-900 dark:text-red-100',
        }
      case 'obsoleta':
        return {
          title: 'Versión obsoleta',
          description: 'Esta versión ya no es relevante y ha sido reemplazada.',
          icon: Package,
          className:
            'bg-slate-50 border-slate-200 dark:bg-slate-900/20 dark:border-slate-800',
          iconColor: 'text-slate-600 dark:text-slate-500',
          textColor: 'text-slate-900 dark:text-slate-100',
        }
      case 'supersedida':
        return {
          title: 'Versión supersedida',
          description:
            'Esta versión ha sido reemplazada por una versión más reciente.',
          icon: AlertTriangle,
          className:
            'bg-amber-50 border-amber-200 dark:bg-amber-900/20 dark:border-amber-800',
          iconColor: 'text-amber-600 dark:text-amber-500',
          textColor: 'text-amber-900 dark:text-amber-100',
        }
      default:
        return null
    }
  }

  const config = getConfig()
  if (!config) return null

  const Icon = config.icon

  return (
    <div className={`rounded-xl border p-4 ${config.className}`}>
      <div className='flex gap-3'>
        <Icon className={`h-5 w-5 ${config.iconColor} mt-0.5 flex-shrink-0`} />
        <div className='flex-1'>
          <h4 className={`text-sm font-semibold ${config.textColor}`}>
            {config.title}
          </h4>
          <p className={`text-sm ${config.textColor} mt-1 opacity-90`}>
            {config.description}
          </p>

          {/* Motivo */}
          {motivo && (
            <div className='mt-2'>
              <p className={`text-sm ${config.textColor} opacity-80`}>
                <strong>Motivo:</strong> {motivo}
              </p>
            </div>
          )}

          {/* Botón ver versión correcta */}
          {versionCorrectaId && onVerVersionCorrecta && (
            <button
              onClick={onVerVersionCorrecta}
              className='mt-3 inline-flex items-center gap-1.5 rounded-lg border border-current bg-white px-3 py-1.5 text-sm font-medium opacity-60 transition-opacity hover:opacity-100 dark:bg-slate-800'
            >
              <CheckCircle size={14} />
              Ver versión correcta
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
