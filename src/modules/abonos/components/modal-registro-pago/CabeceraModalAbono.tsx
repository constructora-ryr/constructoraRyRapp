import type { ReactNode } from 'react'

import type { LucideIcon } from 'lucide-react'

import { TEMA_DOCUMENTOS } from '@/shared/documentos/config/documentos-tema'
import { cn } from '@/shared/utils/helpers'

/** Encabezado rojo de las modales de un abono */
export function CabeceraModalAbono({
  icon: Icon,
  titulo,
  subtitulo,
  accion,
}: {
  icon: LucideIcon
  titulo: string
  subtitulo?: ReactNode
  /** Botón de cerrar, si el contenedor no trae uno propio */
  accion?: ReactNode
}) {
  return (
    <header
      className={cn(
        'relative flex min-h-[4.5rem] flex-shrink-0 items-center gap-3 overflow-hidden bg-gradient-to-br py-3 pl-4 text-white sm:pl-5',
        accion ? 'pr-4' : 'pr-16',
        TEMA_DOCUMENTOS.gradient
      )}
    >
      <span
        aria-hidden
        className='pointer-events-none absolute inset-y-0 right-0 w-1/3 bg-black/10 [clip-path:polygon(40%_0,100%_0,100%_100%,0_100%)]'
      />
      <Icon aria-hidden className='relative h-6 w-6 flex-shrink-0' />
      <div className='relative min-w-0 flex-1'>
        <h2 className='font-[family-name:var(--font-jakarta)] text-lg font-bold leading-snug'>
          {titulo}
        </h2>
        {subtitulo ? (
          <p className='text-sm leading-snug text-white/90'>{subtitulo}</p>
        ) : null}
      </div>
      {accion ? <div className='relative flex-shrink-0'>{accion}</div> : null}
    </header>
  )
}
