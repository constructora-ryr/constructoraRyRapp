/**
 * Estilos centralizados para DocumentoReemplazarArchivoModal
 * Cumple con regla de separación de responsabilidades
 */

/** Rojo de la marca sobre neutros, igual en todos los módulos */
const colors = {
  gradient: 'from-[#d42f2f] via-[#c62828] to-[#8e1620]',
  text: 'text-[#c62828] dark:text-red-400',
  border: 'border-slate-200 dark:border-slate-700',
  bgLight: 'bg-slate-50 dark:bg-slate-700/40',
  textDark: 'text-slate-900 dark:text-white',
  textMedium: 'text-slate-700 dark:text-slate-200',
  focusBorder: 'focus:border-[#c62828] focus:outline-none',
  focusRing: 'focus:ring-2 focus:ring-[#c62828]/20',
}

export const getReemplazarArchivoModalStyles = () => {
  return {
    // Contenedor principal
    backdrop: 'fixed inset-0 z-50 flex items-center justify-center p-4',
    backdropOverlay: 'absolute inset-0 bg-slate-950/70',
    modal:
      'relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-800 shadow-2xl',

    // Header
    header: {
      container: `sticky top-0 z-10 bg-gradient-to-br ${colors.gradient} px-4 py-3`,
      content: 'flex items-center justify-between',
      leftSection: 'flex items-center gap-2.5',
      icon: 'flex-shrink-0',
      title:
        'font-[family-name:var(--font-jakarta)] text-lg font-bold text-white flex items-center gap-2',
      badge: 'text-sm font-medium px-1.5 py-0.5 rounded-md bg-white/20',
      subtitle: 'text-sm text-white/90',
      closeButton:
        'rounded-lg p-1.5 text-white transition-colors hover:bg-white/20 hover:text-white disabled:opacity-50',
    },

    // Advertencia
    warning: {
      container: `mx-4 mt-3 rounded-lg border ${colors.border} ${colors.bgLight} p-3`,
      content: 'flex gap-2',
      icon: `flex-shrink-0 ${colors.text} mt-0.5`,
      title: `text-sm font-semibold ${colors.textDark}`,
      list: `mt-1.5 list-disc space-y-1 pl-4 text-sm ${colors.textMedium}`,
    },

    // Formulario
    form: {
      container: 'p-4 space-y-3',
      label:
        'flex items-center gap-1.5 text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5',
      input: `w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm transition-colors ${colors.focusBorder} ${colors.focusRing} disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900`,
      textarea: `w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm transition-colors ${colors.focusBorder} ${colors.focusRing} disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 resize-none`,
      helperText: 'mt-1 text-sm text-slate-600 dark:text-slate-400',
    },

    // Archivo actual
    currentFile: {
      container: 'rounded-lg bg-slate-50 p-3 dark:bg-slate-900/50',
      label:
        'flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5',
      filename: 'text-sm font-semibold text-slate-900 dark:text-white',
      size: 'text-sm text-slate-600 dark:text-slate-400 mt-1',
    },

    // Drag & Drop
    dragDrop: {
      containerBase:
        'relative rounded-lg border-2 border-dashed p-4 text-center transition-all',
      containerActive: 'border-[#c62828] bg-red-50 dark:bg-red-950/30',
      containerInactive:
        'border-slate-300 hover:border-slate-400 dark:border-slate-700',
      containerDisabled: 'opacity-50 pointer-events-none',
      input:
        'absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed',
      content: 'flex flex-col items-center gap-1.5',
      icon: colors.text,
      filename: 'text-sm font-medium text-slate-900 dark:text-white',
      fileSize: 'text-sm text-slate-600 dark:text-slate-400',
      changeButton: `text-sm ${colors.text} hover:opacity-70 mt-0.5`,
      emptyTitle: 'text-sm font-medium text-slate-900 dark:text-white',
      emptySubtitle: 'text-sm text-slate-600 dark:text-slate-400',
    },

    // Barra de progreso
    progress: {
      container: 'space-y-1.5',
      header: 'flex items-center justify-between text-sm',
      label: 'text-slate-600 dark:text-slate-400',
      percentage: `font-medium ${colors.text}`,
      bar: 'h-1.5 w-full overflow-hidden rounded-[4px] bg-slate-200 dark:bg-slate-700',
      fill: `h-full bg-[#c62828]`,
    },

    // Botones
    buttons: {
      container:
        'flex flex-col sm:flex-row gap-2 pt-3 border-t border-slate-200 dark:border-slate-700',
      cancel:
        'flex-1 rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-700',
      submit: `w-full rounded-lg bg-[#c62828] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#a81f22] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5`,
      tooltipWrapper: 'flex-1 relative group',
    },

    // Tooltip
    tooltip: {
      container:
        'absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-slate-900 dark:bg-slate-700 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap shadow-lg z-10',
      arrow:
        'absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-slate-900 dark:border-t-slate-700',
    },
  } as const
}

// Export para compatibilidad con código existente (default a proyectos)
export const reemplazarArchivoModalStyles = getReemplazarArchivoModalStyles()
