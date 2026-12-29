'use client'

import { formatCOP } from '@/shared/components/list-page'
import { cn } from '@/shared/utils/helpers'

import { fuenteVisual } from './fuente-visual'
import { ResumenDinero } from './ResumenDinero'

interface RecaudoPorFuenteProps {
  etiqueta: string
  /** Cifra principal, ya formateada */
  valor: string
  detalle: string
  porFuente: { tipo: string; monto: number }[]
  /** Todas las fuentes con abonos: se listan aunque lo filtrado no sume */
  fuentes: string[]
  /** Fuente filtrada ('todas' = ninguna) */
  seleccionada: string
  onSeleccionar: (tipo: string) => void
}

/**
 * Cuánto se ha recaudado y de dónde salió. La leyenda es el filtro de fuente
 * de la lista; un segundo clic lo quita.
 */
export function RecaudoPorFuente({
  etiqueta,
  valor,
  detalle,
  porFuente,
  fuentes,
  seleccionada,
  onSeleccionar,
}: RecaudoPorFuenteProps) {
  const total = porFuente.reduce((s, f) => s + f.monto, 0)
  const hayFiltro = seleccionada !== 'todas'

  // Sin dinero que repartir (solo anulados) la leyenda sigue sirviendo de filtro
  const leyenda =
    total > 0 ? [...porFuente] : fuentes.map(tipo => ({ tipo, monto: 0 }))
  if (hayFiltro && !leyenda.some(f => f.tipo === seleccionada))
    leyenda.push({ tipo: seleccionada, monto: 0 })

  return (
    <ResumenDinero
      ariaLabel='Recaudo por fuente de pago'
      etiqueta={etiqueta}
      valor={valor}
      detalle={detalle}
    >
      <div
        aria-hidden
        className='flex h-2.5 w-full gap-0.5 overflow-hidden rounded-[4px] bg-slate-200 dark:bg-slate-700'
      >
        {porFuente.map(f => (
          <span
            key={f.tipo}
            style={{ width: `${(f.monto / total) * 100}%` }}
            className={cn(
              'h-full min-w-[4px] transition-opacity',
              fuenteVisual(f.tipo).solid,
              hayFiltro && seleccionada !== f.tipo && 'opacity-25'
            )}
          />
        ))}
      </div>

      <div
        role='group'
        aria-label='Filtrar por fuente de pago'
        className='-mx-2 mt-1.5 grid grid-cols-2 sm:grid-cols-3 min-[1800px]:flex'
      >
        {leyenda.map(f => {
          const elegida = seleccionada === f.tipo
          return (
            <button
              key={f.tipo}
              type='button'
              aria-pressed={elegida}
              title={total > 0 ? `${f.tipo}: ${formatCOP(f.monto)}` : undefined}
              onClick={() => onSeleccionar(elegida ? 'todas' : f.tipo)}
              className={cn(
                'flex min-h-10 items-center gap-2 rounded-lg px-2 text-left text-[13px] leading-tight text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c62828] dark:text-slate-300 dark:hover:bg-slate-700/50 sm:min-h-8',
                elegida &&
                  'bg-slate-100 font-semibold text-slate-900 dark:bg-slate-700 dark:text-white'
              )}
            >
              <span
                aria-hidden
                className={cn(
                  'h-2.5 w-2.5 flex-shrink-0 rounded-[3px]',
                  fuenteVisual(f.tipo).solid
                )}
              />
              <span className='flex-1 sm:flex-initial'>{f.tipo}</span>
              {total > 0 ? (
                <span className='font-semibold tabular-nums text-slate-900 dark:text-white'>
                  {Math.round((f.monto / total) * 100)}%
                </span>
              ) : null}
            </button>
          )
        })}
      </div>
    </ResumenDinero>
  )
}
