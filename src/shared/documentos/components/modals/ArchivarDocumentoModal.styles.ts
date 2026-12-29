/**
 * ============================================
 * STYLES: ArchivarDocumentoModal
 * ============================================
 * Clases de Tailwind centralizadas
 */

export const getArchivarDocumentoModalStyles = () => {
  return {
    // ✅ Responsive: p-2 móvil, p-4 tablet+
    overlay: 'fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4',
    backdrop: 'absolute inset-0 bg-slate-950/70',

    modal: {
      // ✅ Responsive: full width móvil, max-w-lg desktop
      container:
        'relative w-full max-w-full sm:max-w-lg rounded-2xl bg-white dark:bg-slate-800 shadow-2xl overflow-hidden',
    },

    header: {
      // ✅ Theming dinámico + compactación estándar
      container:
        'relative overflow-hidden bg-gradient-to-br from-[#d42f2f] via-[#c62828] to-[#8e1620] px-4 py-4 sm:px-6',
      pattern: 'hidden',
      content: 'relative z-10 flex items-center justify-between gap-2',
      iconWrapper: 'flex-shrink-0',
      icon: 'h-4 w-4 sm:h-5 sm:w-5 text-white',
      textWrapper: 'flex items-center gap-2 sm:gap-3 flex-1 min-w-0',
      title:
        'font-[family-name:var(--font-jakarta)] text-base sm:text-lg font-bold text-white break-words',
      subtitle: 'text-sm text-white/90 ',
      closeButton:
        'rounded-lg p-1.5 sm:p-2 text-white/90 hover:bg-white/10 hover:text-white transition-all disabled:opacity-50 flex-shrink-0',
    },

    content: {
      // ✅ Padding responsive
      container:
        'p-4 sm:p-6 space-y-3 sm:space-y-4 max-h-[60vh] sm:max-h-[70vh] overflow-y-auto',

      infoBox: {
        wrapper:
          'rounded-lg bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 p-3 sm:p-4',
        label: 'text-sm text-slate-600 dark:text-slate-400 mb-1',
        value:
          'text-sm sm:text-base font-semibold text-slate-900 dark:text-white break-words',
        warning:
          'text-sm text-amber-600 dark:text-amber-400 mt-2 flex items-center gap-1.5',
        warningIcon: 'w-3.5 h-3.5 flex-shrink-0',
      },

      form: {
        field: 'space-y-2',
        label: 'block text-sm font-semibold text-slate-700 dark:text-slate-300',
        required: 'text-red-500',
        // ✅ Focus con color del módulo
        select: `w-full px-3 sm:px-4 py-2 sm:py-2.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg
                 focus:border-[#c62828] focus:outline-none focus:ring-2 focus:ring-[#c62828]/20 transition-colors text-sm
                 text-slate-900 dark:text-white disabled:opacity-50`,
        textarea: `w-full px-3 sm:px-4 py-2 sm:py-2.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg
                   focus:border-[#c62828] focus:outline-none focus:ring-2 focus:ring-[#c62828]/20 transition-colors resize-none text-sm
                   text-slate-900 dark:text-white placeholder:text-slate-400 disabled:opacity-50`,
      },

      alert: {
        wrapper:
          'flex items-start gap-2 p-2.5 sm:p-3 rounded-lg bg-slate-50 dark:bg-slate-700/40 border border-slate-200 dark:border-slate-700',
        icon: 'w-4 h-4 text-slate-700 dark:text-slate-200 mt-0.5 flex-shrink-0',
        text: 'text-sm text-slate-700 dark:text-slate-200',
      },

      error: {
        wrapper:
          'flex items-start gap-2 p-2.5 sm:p-3 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50',
        icon: 'w-4 h-4 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0',
        text: 'text-sm text-red-900 dark:text-red-100',
      },
    },

    footer: {
      // ✅ Footer responsive con stack vertical en móvil
      container:
        'flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2 sm:gap-3 border-t border-slate-200 dark:border-slate-700 px-4 sm:px-6 py-3 sm:py-4 bg-slate-50 dark:bg-slate-900/50',
      cancelButton:
        'px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-all disabled:opacity-50 order-2 sm:order-1',
      // ✅ Botón con gradiente del módulo
      confirmButton:
        'order-1 flex items-center justify-center gap-2 rounded-lg bg-[#c62828] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#a81f22] disabled:cursor-not-allowed disabled:opacity-50 sm:order-2',
    },
  } as const
}
