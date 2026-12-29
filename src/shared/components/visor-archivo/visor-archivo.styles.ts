/** Estilos compartidos de los visores de archivo (abonos, documentos) */

export const visorArchivoStyles = {
  // Sin backdrop-blur: es el mayor causante de lag al scrollear
  overlay: 'fixed inset-0 z-[9999] bg-slate-950/75',
  // Mobile: pantalla completa; desktop: margen con esquinas redondeadas
  modal:
    'fixed inset-0 z-[10000] flex flex-col overflow-hidden bg-white shadow-2xl dark:bg-slate-900 md:inset-6 md:rounded-2xl',

  header: {
    // El degradado lo pone cada visor
    container:
      'relative flex flex-wrap items-center justify-between gap-x-4 gap-y-3 overflow-hidden bg-gradient-to-br px-4 py-3.5 sm:px-6',
    glow: 'pointer-events-none absolute inset-y-0 right-0 w-1/3 bg-black/15 [clip-path:polygon(35%_0,100%_0,100%_100%,0_100%)]',
    // En celular el título no cede su ancho: las acciones bajan de renglón
    left: 'relative flex min-w-[15rem] flex-1 items-center gap-3 sm:min-w-0',
    iconWrap: 'flex-shrink-0 text-white',
    title:
      'line-clamp-2 break-words font-[family-name:var(--font-jakarta)] text-lg font-bold leading-snug tabular-nums text-white sm:text-xl',
    subtitle: 'truncate text-sm text-white/90',
    actions: 'relative ml-auto flex flex-shrink-0 flex-wrap items-center gap-2',
    btnClose:
      'flex h-10 w-10 items-center justify-center rounded-lg border border-white/30 bg-white/15 text-white transition-colors hover:bg-white/30',
  },

  // Botones de acción del encabezado (los usa cada visor)
  accion: {
    btn: 'inline-flex items-center gap-1.5 min-h-10 rounded-lg border border-white/30 bg-black/15 px-3 text-sm font-semibold text-white transition-colors hover:bg-white/30 disabled:opacity-50',
    btnDanger:
      'inline-flex items-center gap-1.5 min-h-10 rounded-lg border border-white/30 bg-black/15 px-3 text-sm font-semibold text-white transition-colors hover:bg-black/40',
    label: 'hidden sm:inline',
    insignia:
      'inline-flex flex-shrink-0 items-center gap-1 rounded-md bg-white/20 px-2 py-0.5 text-sm font-bold text-white',
  },

  // Mobile: columna con scroll (archivo arriba, datos abajo); desktop: fila
  body: 'flex flex-1 flex-col overflow-y-auto md:flex-row md:overflow-hidden',

  // Panel lateral de datos
  sidebar: {
    container:
      'w-full flex-shrink-0 space-y-4 border-t border-slate-200 bg-slate-50/60 p-5 dark:border-slate-700 dark:bg-slate-900 md:w-[22rem] md:overflow-y-auto md:border-l md:border-t-0',
    sectionTitle: 'mb-2 text-base font-bold text-slate-900 dark:text-white',
    card: 'rounded-xl border border-slate-200 bg-white px-4 py-2 dark:border-slate-700/60 dark:bg-slate-800/60',
    row: 'py-2.5',
    rowIcon:
      'flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg ring-1 ring-inset',
    rowLabel: 'text-sm text-slate-600 dark:text-slate-400',
    rowValue: 'text-[15px] font-semibold text-slate-900 dark:text-white',
    divider: 'border-t border-slate-200 dark:border-slate-700/60',
  },
} as const
