/**
 * Estilos de Traslado de vivienda: los de Asignar vivienda más las alertas
 * y los estados de los campos.
 */

import { styles as baseStyles } from '@/modules/clientes/pages/asignar-vivienda-v2/styles'
import {
  AVISO,
  CAMPO,
} from '@/shared/components/accordion-wizard/accordion-wizard.styles'

export const styles = {
  ...baseStyles,

  label: { base: CAMPO.etiqueta, required: CAMPO.obligatorio },
  input: {
    base: CAMPO.control,
    error: `${CAMPO.control} !border-red-500`,
  },

  alert: {
    error:
      'flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2.5 text-[13px] leading-snug text-red-800 dark:bg-red-500/10 dark:text-red-300',
    warning: AVISO.ambar,
    icon: 'mt-px h-4 w-4 shrink-0',
    content: 'min-w-0 flex-1',
    title: 'font-semibold',
    message: 'mt-0.5',
  },
} as const
