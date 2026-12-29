/**
 * Estilos de las modales de un abono (registrar, editar y anular): un solo
 * color, el rojo de la marca. El color de la fuente queda en su ficha.
 */

const INPUT_BASE =
  'min-h-11 w-full rounded-lg border bg-white px-3 py-2.5 text-base text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:ring-2 disabled:opacity-60 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500 dark:[color-scheme:dark] sm:min-h-10 sm:py-2 sm:text-sm'

const DIALOGO =
  'flex max-h-[92dvh] w-[calc(100%-1rem)] flex-col gap-0 overflow-hidden rounded-2xl border-0 bg-white p-0 sm:rounded-2xl shadow-2xl dark:bg-slate-900 [&>button:last-child]:flex [&>button:last-child]:h-10 [&>button:last-child]:w-10 [&>button:last-child]:items-center [&>button:last-child]:justify-center [&>button:last-child]:rounded-lg [&>button:last-child]:border [&>button:last-child]:opacity-100 [&>button:last-child]:ring-offset-0'

export const modalAbonoStyles = {
  /** DialogContent con encabezado rojo: el botón de cerrar va en blanco */
  dialogo: `${DIALOGO} sm:max-w-[540px] [&>button:last-child]:border-white/40 [&>button:last-child]:bg-black/10 [&>button:last-child]:text-white hover:[&>button:last-child]:bg-black/25 focus:[&>button:last-child]:ring-white`,
  /** DialogContent sin encabezado (resultado) */
  dialogoResultado: `${DIALOGO} sm:max-w-[420px] [&>button:last-child]:border-slate-200 [&>button:last-child]:text-slate-600 dark:[&>button:last-child]:border-slate-700 dark:[&>button:last-child]:text-slate-300`,
  cuerpo: 'relative min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-5',
  label:
    'mb-1.5 flex flex-wrap items-baseline gap-x-1 text-sm font-semibold text-slate-900 dark:text-white',
  obligatorio: 'text-[#c62828] dark:text-red-400',
  opcional: 'text-[13px] font-normal text-slate-600 dark:text-slate-400',
  ayuda: 'mt-1 text-[13px] leading-snug text-slate-600 dark:text-slate-400',
  input: `${INPUT_BASE} border-slate-300 focus:border-[#c62828] focus:ring-[#c62828]/20 dark:border-slate-700`,
  inputError: `${INPUT_BASE} border-red-500 focus:ring-red-500/20 dark:border-red-500`,
  error:
    'mt-1 flex items-start gap-1.5 text-[13px] font-medium leading-snug text-red-700 dark:text-red-400',
  avisoError:
    'flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-800 dark:bg-red-500/10 dark:text-red-300',
  avisoAmbar:
    'flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2.5 text-[13px] leading-snug text-amber-900 dark:bg-amber-500/10 dark:text-amber-200',
  /** Botones: a lo ancho en celular, a la derecha en escritorio */
  pie: 'flex flex-shrink-0 gap-2 border-t border-slate-200 px-4 py-3 dark:border-slate-700 sm:justify-end sm:px-5 [&>button]:h-11 [&>button]:flex-1 [&>button]:rounded-lg [&>button]:px-3 sm:[&>button]:h-10 sm:[&>button]:flex-none sm:[&>button]:px-4',
} as const
