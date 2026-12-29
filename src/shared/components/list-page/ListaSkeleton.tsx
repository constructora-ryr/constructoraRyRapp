/** Carga de las listas de marca: mismo encabezado y alto de fila que la tabla */
export function ListaSkeleton({ filas = 8 }: { filas?: number }) {
  const barra = 'animate-pulse rounded bg-slate-200 dark:bg-slate-700'
  return (
    <div
      role='status'
      aria-label='Cargando'
      className='overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700/60 dark:bg-slate-800/60'
    >
      <div className='hidden h-10 bg-zinc-900 dark:bg-zinc-950 md:block' />
      <div className='divide-y divide-slate-200 dark:divide-slate-700/60'>
        {Array.from({ length: filas }, (_, i) => (
          <div key={i} className='flex items-center gap-4 px-4 py-3 md:px-6'>
            <div className={`${barra} h-9 w-9 flex-shrink-0 !rounded-lg`} />
            <div className='flex-1 space-y-2'>
              <div
                className={`${barra} h-3.5`}
                style={{ width: `${35 + ((i * 13) % 30)}%` }}
              />
              <div className={`${barra} h-3 w-1/4`} />
            </div>
            <div className={`${barra} hidden h-6 w-24 md:block`} />
            <div className='hidden w-52 space-y-2 md:block'>
              <div className={`${barra} h-3.5 w-3/5`} />
              <div className={`${barra} h-1.5 w-full`} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
