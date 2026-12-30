/** Estilos compartidos de los visores de archivo (abonos, documentos) */

const ACCION =
  'inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap sm:gap-2 sm:px-3.5 rounded-lg border px-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c62828] focus-visible:ring-offset-2 disabled:opacity-50 dark:focus-visible:ring-offset-slate-900'

export const visorArchivoStyles = {
  // Sin backdrop-blur: es el mayor causante de lag al scrollear
  overlay: 'fixed inset-0 z-[9999] bg-slate-950/75',
  // Mobile: pantalla completa; desktop: margen con esquinas redondeadas
  modal:
    'fixed inset-0 z-[10000] flex flex-col overflow-hidden bg-white shadow-2xl dark:bg-slate-900 md:inset-6 md:rounded-2xl',

  // Mismo corte diagonal del encabezado de las páginas: identidad sobre el
  // color de quien lo usa y las acciones sobre fondo claro. En celular, las
  // acciones bajan de renglón y cerrar queda arriba a la derecha.
  header: {
    container:
      'relative flex flex-shrink-0 flex-col border-b border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900 md:flex-row md:items-stretch',
    left: 'relative flex min-w-0 items-center gap-3 py-3 pl-4 pr-16 text-white md:max-w-[62%] md:py-4 md:pl-5 md:pr-20',
    fondo:
      'absolute inset-0 bg-gradient-to-br md:[clip-path:polygon(0_0,calc(100%_-_1.125rem)_0,calc(100%_-_3rem)_100%,0_100%)]',
    franja:
      'absolute inset-0 hidden bg-zinc-900 [clip-path:polygon(calc(100%_-_0.5625rem)_0,100%_0,calc(100%_-_1.875rem)_100%,calc(100%_-_2.4375rem)_100%)] dark:bg-white md:block',
    iconWrap:
      'relative flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-white text-zinc-900 shadow-sm',
    title:
      'line-clamp-2 break-words font-[family-name:var(--font-jakarta)] text-lg font-bold leading-snug tabular-nums sm:text-xl',
    subtitle: 'truncate text-sm text-white',
    actions:
      'flex flex-wrap items-center gap-2 px-3 py-2.5 empty:hidden sm:px-4 md:ml-auto md:py-0 md:pl-2 md:pr-2',
    cerrar: 'absolute right-3 top-3 md:static md:flex md:items-center md:pr-4',
    btnClose:
      'flex h-10 w-10 items-center justify-center rounded-lg text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white dark:md:text-slate-300 dark:md:hover:bg-slate-800 md:text-slate-600 md:hover:bg-slate-100 md:hover:text-slate-900 md:focus-visible:ring-[#c62828]',
  },

  // Botones de acción del encabezado (los usa cada visor)
  accion: {
    btnPrimario: `${ACCION} border-zinc-900 bg-zinc-900 text-white hover:bg-zinc-700 dark:border-white dark:bg-white dark:text-zinc-900 dark:hover:bg-slate-200`,
    btn: `${ACCION} border-slate-300 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700`,
    btnDanger: `${ACCION} border-red-200 bg-white text-[#c62828] hover:bg-red-50 dark:border-red-900 dark:bg-slate-800 dark:text-red-400 dark:hover:bg-red-950/40`,
    insignia:
      'inline-flex flex-shrink-0 items-center gap-1 rounded-md bg-white px-2 py-0.5 text-xs font-bold text-zinc-900',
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
