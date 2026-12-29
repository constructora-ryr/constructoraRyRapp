'use client'

import { NotebookPen } from 'lucide-react'

import type { Cliente } from '@/modules/clientes/types'
import { TarjetaDetalle } from '@/shared/components/detalle'

export function NotasCard({ cliente }: { cliente: Cliente }) {
  if (!cliente.notas) return null

  return (
    <TarjetaDetalle
      icon={NotebookPen}
      tono='ambar'
      titulo='Notas y observaciones'
    >
      <p className='max-w-[75ch] whitespace-pre-line border-l-4 border-amber-400 pl-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300'>
        {cliente.notas}
      </p>
    </TarjetaDetalle>
  )
}
