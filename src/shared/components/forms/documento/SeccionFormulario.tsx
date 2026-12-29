import type { ReactNode } from 'react'

/** Sección numerada del formulario de documento ("2 Datos del documento") */
export function SeccionFormulario({
  numero,
  titulo,
  descripcion,
  children,
}: {
  numero: number
  titulo: string
  descripcion?: string
  children: ReactNode
}) {
  return (
    <section className='space-y-3'>
      <header className='flex items-start gap-3'>
        <span className='flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-md bg-zinc-900 font-[family-name:var(--font-jakarta)] text-sm font-bold text-white dark:bg-white dark:text-zinc-900'>
          {numero}
        </span>
        <div className='min-w-0'>
          <h3 className='text-base font-bold leading-7 text-slate-900 dark:text-white'>
            {titulo}
          </h3>
          {descripcion ? (
            <p className='text-sm text-slate-600 dark:text-slate-400'>
              {descripcion}
            </p>
          ) : null}
        </div>
      </header>
      {children}
    </section>
  )
}
