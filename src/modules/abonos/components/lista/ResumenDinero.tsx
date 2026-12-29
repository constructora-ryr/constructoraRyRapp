import type { ReactNode } from 'react'

interface ResumenDineroProps {
  /** Nombre accesible de la sección */
  ariaLabel: string
  etiqueta: string
  valor: string
  detalle: ReactNode
  /** Barra y leyenda */
  children: ReactNode
}

/**
 * Franja de dinero sobre las listas de Abonos: una sola cifra que manda y, al
 * lado, la barra que la explica.
 */
export function ResumenDinero({
  ariaLabel,
  etiqueta,
  valor,
  detalle,
  children,
}: ResumenDineroProps) {
  return (
    <section
      aria-label={ariaLabel}
      className='grid items-center gap-x-10 gap-y-4 rounded-2xl bg-white px-5 py-4 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800/60 dark:shadow-none dark:ring-slate-700/60 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)]'
    >
      <div aria-live='polite'>
        <p className='text-[13px] text-slate-600 dark:text-slate-400'>
          {etiqueta}
        </p>
        <p className='font-[family-name:var(--font-jakarta)] text-xl font-bold tabular-nums tracking-tight text-slate-900 dark:text-white'>
          {valor}
        </p>
        <p className='text-[13px] tabular-nums text-slate-600 dark:text-slate-400'>
          {detalle}
        </p>
      </div>
      <div className='min-w-0'>{children}</div>
    </section>
  )
}

/** Mismo alto que la franja, para que la lista no salte al cargar */
export function ResumenDineroSkeleton() {
  return (
    <div
      aria-hidden
      className='h-[100px] animate-pulse rounded-2xl bg-white ring-1 ring-slate-200 dark:bg-slate-800/60 dark:ring-slate-700/60'
    />
  )
}
