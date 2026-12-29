/**
 * Colores del sistema de documentos: los mismos en Proyectos, Viviendas y
 * Clientes (rojo de la marca sobre neutros).
 */
export const TEMA_DOCUMENTOS = {
  /** Encabezado del visor (va con bg-gradient-to-…) */
  gradient: 'from-[#d42f2f] via-[#c62828] to-[#8e1620]',
  /** Botón principal */
  boton:
    'bg-[#c62828] text-white hover:bg-[#a81f22] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c62828] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900',
  /** Filtro activo o archivo elegido */
  activo:
    'border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-900',
  /** Texto de acento */
  texto: 'text-[#c62828] dark:text-red-400',
  /** Foco de campos */
  foco: 'focus:border-[#c62828] focus:ring-[#c62828]/20',
} as const
