import { Inbox, Plus, type LucideIcon } from 'lucide-react'

import { VacioDetalle } from '@/shared/components/detalle/TarjetaDetalle'
import { BotonPrincipal } from '@/shared/components/list-page/BotonesEncabezado'

interface EmptyStateProps {
  icon?: LucideIcon
  title: string
  description?: string
  action?: {
    label: string
    onClick: () => void
    icon?: LucideIcon
  }
  className?: string
}

/** Lista o sección sin contenido: qué falta y el botón para resolverlo */
export function EmptyState({
  icon = Inbox,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <VacioDetalle
      icon={icon}
      titulo={title}
      className={className}
      accion={
        action ? (
          <BotonPrincipal
            variante='marca'
            icon={action.icon ?? Plus}
            onClick={action.onClick}
          >
            {action.label}
          </BotonPrincipal>
        ) : undefined
      }
    >
      {description}
    </VacioDetalle>
  )
}
