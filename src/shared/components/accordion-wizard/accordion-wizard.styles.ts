/**
 * Estilos de los asistentes (crear, editar, asignar y trasladar): los mismos
 * para todos los módulos. El rojo de la marca queda para el foco y el botón
 * principal; lo elegido va en negro; el color restante solo indica estado.
 */

const CONTROL =
  'min-h-11 w-full rounded-lg border bg-white px-3 py-2.5 text-base text-slate-900 outline-none transition-colors placeholder:text-slate-500 focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-600 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-400 dark:[color-scheme:dark] dark:disabled:bg-slate-800 dark:disabled:text-slate-400 sm:text-sm'

const BORDE =
  'border-slate-300 focus:border-[#c62828] focus:ring-[#c62828]/20 dark:border-slate-600 dark:focus:border-red-400'

const BORDE_ERROR =
  'border-red-500 focus:border-red-500 focus:ring-red-500/20 dark:border-red-500'

const FOCO =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c62828] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900'

/** Campos con la etiqueta encima */
export const CAMPO = {
  etiqueta: 'mb-1.5 block text-sm font-semibold text-slate-900 dark:text-white',
  obligatorio: 'ml-0.5 text-[#c62828] dark:text-red-400',
  opcional: 'text-[13px] font-normal text-slate-600 dark:text-slate-400',
  control: `${CONTROL} ${BORDE}`,
  controlError: BORDE_ERROR,
  /** Ícono dentro del control (que lleva `conIcono`) */
  icono:
    'pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-slate-500 dark:text-slate-400',
  conIcono: 'pl-9 sm:pl-9',
  ayuda: 'mt-1.5 text-[13px] leading-snug text-slate-600 dark:text-slate-400',
  error:
    'mt-1.5 flex items-start gap-1.5 text-[13px] font-medium leading-snug text-red-700 dark:text-red-400',
} as const

/** Opciones que se eligen con un toque (chips, tarjetas, números) */
export const OPCION = {
  base: `border transition-colors ${FOCO}`,
  libre:
    'border-slate-300 bg-white text-slate-800 hover:border-slate-500 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-400 dark:hover:bg-slate-800',
  /** Chip o número elegido */
  elegida:
    'border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-900',
  /** Tarjeta elegida: contorno negro para que su contenido siga legible */
  tarjetaElegida:
    'border-zinc-900 bg-slate-50 ring-1 ring-zinc-900 dark:border-white dark:bg-slate-800 dark:ring-white',
  /** Ícono dentro de una tarjeta de opción */
  icono:
    'flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300',
  iconoElegido:
    'flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-zinc-900 text-white dark:bg-white dark:text-zinc-900',
  grupoError: 'ring-2 ring-red-500/40 ring-offset-2 dark:ring-offset-slate-900',
} as const

export const AVISO = {
  ambar:
    'flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2.5 text-[13px] leading-snug text-amber-900 dark:bg-amber-500/10 dark:text-amber-200',
  verde:
    'flex items-start gap-2 rounded-lg bg-emerald-50 px-3 py-2.5 text-[13px] leading-snug text-emerald-900 dark:bg-emerald-500/10 dark:text-emerald-200',
  gris: 'flex items-start gap-2 rounded-lg bg-slate-100 px-3 py-2.5 text-[13px] leading-snug text-slate-700 dark:bg-slate-700/50 dark:text-slate-200',
} as const

/** Botón de texto en rojo (Editar, Cancelar, volver a un valor…) */
export const ENLACE = `inline-flex min-h-10 flex-shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-sm font-semibold text-[#c62828] transition-colors hover:bg-red-50 disabled:opacity-50 dark:text-red-400 dark:hover:bg-red-500/10 ${FOCO}`

const BOTON = `inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-5 text-sm font-semibold transition-[background-color,transform] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 ${FOCO}`

export const BOTONES = {
  principal: `${BOTON} bg-[#c62828] text-white hover:bg-[#a81f22]`,
  secundario: `${BOTON} border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-600 dark:bg-transparent dark:text-slate-100 dark:hover:bg-slate-700/50`,
} as const
