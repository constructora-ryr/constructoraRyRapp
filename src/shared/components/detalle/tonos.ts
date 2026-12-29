/**
 * Colores de las fichas de ícono del detalle.
 * Cada tipo de dato usa siempre el mismo: teléfono azul, dinero verde…
 */

export type Tono =
  | 'marca'
  | 'azul'
  | 'cian'
  | 'verde'
  | 'ambar'
  | 'naranja'
  | 'violeta'
  | 'rosa'
  | 'gris'

/** Fondo tintado + ícono del mismo matiz */
const TONO_FICHA: Record<Tono, string> = {
  marca: 'bg-red-100 text-[#c62828] dark:bg-red-500/20 dark:text-red-300',
  azul: 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300',
  cian: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-500/20 dark:text-cyan-300',
  verde:
    'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
  ambar: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
  naranja:
    'bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-300',
  violeta:
    'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300',
  rosa: 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300',
  gris: 'bg-slate-100 text-slate-600 dark:bg-slate-700/60 dark:text-slate-300',
}

export const ficha = (tono: Tono = 'gris') => TONO_FICHA[tono]
