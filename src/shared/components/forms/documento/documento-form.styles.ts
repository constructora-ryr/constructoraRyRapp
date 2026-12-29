/** Clases compartidas por las secciones del formulario de documento */

export const documentoFormStyles = {
  etiqueta:
    'mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-700 dark:text-slate-300',
  campo:
    'w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400 dark:bg-slate-900/60 dark:text-white dark:disabled:bg-slate-800',
  campoNormal: 'border-slate-300 dark:border-slate-600',
  campoError: 'border-red-500 dark:border-red-500/60',
  ayuda: 'mt-1 text-sm text-slate-600 dark:text-slate-400',
  error:
    'mt-1 flex items-center gap-1 text-sm font-medium text-red-700 dark:text-red-400',
} as const
