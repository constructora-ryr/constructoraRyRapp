/**
 * Estilos de Asignar vivienda (también los usa Traslado de vivienda): los
 * campos comunes de los asistentes más lo propio de los montos.
 */

import {
  CAMPO,
  ENLACE,
} from '@/shared/components/accordion-wizard/accordion-wizard.styles'

export const styles = {
  field: {
    label: CAMPO.etiqueta,
    opcional: CAMPO.opcional,
    input: CAMPO.control,
    /** Con el signo $ delante */
    inputMonto: `${CAMPO.control} !pl-7 tabular-nums`,
    select: CAMPO.control,
    textarea: `${CAMPO.control} block resize-y`,
    error: CAMPO.error,
    hint: CAMPO.ayuda,
    prefix:
      'pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 select-none text-sm text-slate-600 dark:text-slate-400',
    grid2: 'grid grid-cols-1 gap-4 sm:grid-cols-2',
  },

  switch: {
    track: (on: boolean) =>
      `relative h-6 w-11 shrink-0 rounded-full transition-colors ${on ? 'bg-zinc-900 dark:bg-white' : 'bg-slate-300 dark:bg-slate-600'}`,
    thumb: (on: boolean) =>
      `absolute left-0.5 top-0.5 h-5 w-5 rounded-full shadow transition-transform ${on ? 'translate-x-5 bg-white dark:bg-zinc-900' : 'translate-x-0 bg-white'}`,
  },

  enlace: ENLACE,
  charCounter: 'text-[13px] tabular-nums text-slate-600 dark:text-slate-400',
} as const
