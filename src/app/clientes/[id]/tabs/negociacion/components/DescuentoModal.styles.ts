/**
 * Estilos para DescuentoModal
 * Modal para aplicar/modificar descuento en negociación
 */

export const descuentoModalStyles = {
  overlay: 'fixed inset-0 z-50 flex items-center justify-center bg-black/60',
  container:
    'relative w-full max-w-lg mx-4 overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-900',

  // Header
  header: {
    container:
      'bg-gradient-to-br from-[#d42f2f] via-[#c62828] to-[#8e1620] px-5 py-4',
    title: 'text-lg font-bold text-white',
    subtitle: 'mt-0.5 text-xs text-red-100',
    closeButton:
      'absolute right-3 top-3 rounded-lg p-1.5 text-white/70 transition-colors hover:bg-white/20 hover:text-white',
  },

  // Body
  body: {
    container: 'space-y-4 px-5 py-4',
    label:
      'mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400',
    input:
      'w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 transition-all focus:border-[#c62828] focus:ring-2 focus:ring-[#c62828]/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white',
    select:
      'w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 transition-all focus:border-[#c62828] focus:ring-2 focus:ring-[#c62828]/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white',
    textarea:
      'w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 transition-all focus:border-[#c62828] focus:ring-2 focus:ring-[#c62828]/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white',
    error: 'mt-1 text-xs font-medium text-red-500 dark:text-red-400',
  },

  // Preview financiero
  preview: {
    container:
      'rounded-xl border border-slate-200/80 bg-slate-50 p-3 dark:border-slate-700/50 dark:bg-slate-800/50',
    row: 'flex items-center justify-between py-1',
    label: 'text-xs text-slate-500 dark:text-slate-400',
    value: 'text-sm font-bold tabular-nums text-slate-900 dark:text-white',
    valueDanger:
      'text-sm font-bold tabular-nums text-red-600 dark:text-red-400',
    valueSuccess:
      'text-sm font-bold tabular-nums text-emerald-600 dark:text-emerald-400',
    separator:
      'my-1 border-t border-dashed border-slate-200 dark:border-slate-700',
  },

  // Footer
  footer: {
    container:
      'flex items-center justify-end gap-2 border-t border-slate-200 px-5 py-3 dark:border-slate-700/50',
    cancelButton:
      'rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800',
    submitButton:
      'inline-flex items-center gap-2 rounded-lg bg-[#c62828] hover:bg-[#a81f22] px-4 py-2 text-sm font-semibold text-white shadow-lg transition-all hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50',
    removeButton:
      'mr-auto inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-700 transition-colors hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-900/20 dark:text-amber-400 dark:hover:bg-amber-900/40',
  },
} as const
