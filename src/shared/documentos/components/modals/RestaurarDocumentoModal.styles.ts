/** Rojo de la marca sobre neutros, igual en todos los módulos */
const colors = {
  gradient: 'from-[#d42f2f] via-[#c62828] to-[#8e1620]',
}

export const getRestaurarDocumentoModalStyles = () => {
  return {
    overlay: {
      container: 'fixed inset-0 z-50 flex items-center justify-center p-4',
      backdrop: 'absolute inset-0 bg-slate-950/70',
    },
    modal: {
      container:
        'relative w-full max-w-md bg-white dark:bg-slate-800 rounded-2xl shadow-2xl overflow-hidden',
    },
    header: {
      container: `bg-gradient-to-br ${colors.gradient} px-4 py-3`,
      content: 'flex items-center gap-3',
      icon: 'w-6 h-6 text-white',
      title:
        'font-[family-name:var(--font-jakarta)] text-lg font-bold text-white',
      closeButton:
        'absolute top-3 right-3 p-1.5 rounded-lg hover:bg-white/15 text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed',
    },
    content: {
      container: 'p-5 space-y-4',
    },
    footer: {
      container:
        'flex items-center justify-end gap-3 px-5 py-4 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-700',
      cancelButton:
        'px-4 py-2 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed',
      confirmButton: `flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-[#c62828] transition-colors hover:bg-[#a81f22] disabled:opacity-50 disabled:cursor-not-allowed`,
    },
  } as const
}
