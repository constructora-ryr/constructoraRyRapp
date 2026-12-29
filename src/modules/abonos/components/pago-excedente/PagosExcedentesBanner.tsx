'use client'

import { useState } from 'react'

import { ArrowLeftRight } from 'lucide-react'

import { BotonPrincipal } from '@/shared/components/list-page'
import { formatCurrency } from '@/shared/utils/format'

import type { PagoExcedente } from '../../hooks/usePagosExcedentes'

import { ProcesarPagoExcedenteModal } from './ProcesarPagoExcedenteModal'

interface Props {
  pagos: PagoExcedente[]
  negociacionId: string
}

export function PagosExcedentesBanner({ pagos, negociacionId }: Props) {
  const pendientes = pagos.filter(p => p.estado === 'pendiente')
  const [selected, setSelected] = useState<PagoExcedente | null>(null)

  if (pendientes.length === 0) return null

  const totalExcedente = pendientes.reduce(
    (sum, p) => sum + p.monto_excedente,
    0
  )

  return (
    <>
      <div className='flex flex-col gap-4 rounded-2xl bg-amber-50 p-4 ring-1 ring-inset ring-amber-200 dark:bg-amber-950/30 dark:ring-amber-900 sm:flex-row sm:items-center sm:justify-between sm:px-5'>
        <div className='flex items-start gap-3'>
          <ArrowLeftRight className='mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400' />
          <div>
            <p className='text-[15px] font-bold text-slate-900 dark:text-white'>
              Hay que devolverle {formatCurrency(totalExcedente)} al cliente
            </p>
            <p className='mt-0.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300'>
              Pagó más de lo que debía. Registra la devolución una vez
              realizada.
            </p>
          </div>
        </div>
        <div className='flex shrink-0 flex-col gap-2'>
          {pendientes.map(p => (
            <BotonPrincipal
              key={p.id}
              variante='marca'
              onClick={() => setSelected(p)}
            >
              Registrar devolución
              {pendientes.length > 1
                ? ` de ${formatCurrency(p.monto_excedente)}`
                : ''}
            </BotonPrincipal>
          ))}
        </div>
      </div>

      {selected ? (
        <ProcesarPagoExcedenteModal
          isOpen={!!selected}
          onClose={() => setSelected(null)}
          pagoExcedente={selected}
          negociacionId={negociacionId}
        />
      ) : null}
    </>
  )
}
