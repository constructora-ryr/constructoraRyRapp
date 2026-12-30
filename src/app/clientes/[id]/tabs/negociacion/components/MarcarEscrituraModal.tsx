'use client'

import { useState } from 'react'

import { Stamp } from 'lucide-react'
import { toast } from 'sonner'

import { getTodayDateString } from '@/lib/utils/date.utils'

import { guardarEscritura } from '../guardar-escritura'

interface MarcarEscrituraModalProps {
  viviendaId: string
  viviendaLabel: string
  /** Ya pagada: sigue como Saldada y la firma pudo ser hace tiempo */
  pagada: boolean
  onClose: () => void
  onExitosa: () => void
}

export function MarcarEscrituraModal({
  viviendaId,
  viviendaLabel,
  pagada,
  onClose,
  onExitosa,
}: MarcarEscrituraModalProps) {
  const [fecha, setFecha] = useState(pagada ? '' : getTodayDateString())
  const [sinFecha, setSinFecha] = useState(false)
  const [guardando, setGuardando] = useState(false)

  const handleConfirmar = async () => {
    if (!sinFecha && !fecha) return
    setGuardando(true)
    try {
      await guardarEscritura({
        vivienda_id: viviendaId,
        fecha_escritura: sinFecha ? null : fecha,
      })
      toast.success('Vivienda marcada como Escriturada')
      onExitosa()
    } catch (err) {
      toast.error('Error al escriturar', {
        description: err instanceof Error ? err.message : 'Error desconocido',
      })
    } finally {
      setGuardando(false)
    }
  }

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/40'>
      <div className='w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900'>
        <div className='mb-4 flex items-center gap-3'>
          <div className='flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-700/40'>
            <Stamp className='h-5 w-5 text-slate-500 dark:text-slate-400' />
          </div>
          <div>
            <h3 className='text-sm font-bold text-slate-900 dark:text-white'>
              Marcar como Escriturada
            </h3>
            <p className='text-xs text-slate-500 dark:text-slate-400'>
              {viviendaLabel}
            </p>
          </div>
        </div>
        <p className='mb-4 text-[12px] text-slate-600 dark:text-slate-300'>
          {pagada
            ? 'Confirma que la escritura pública ya se firmó. La vivienda sigue como Saldada.'
            : 'Confirma que la escritura pública ya se firmó. La vivienda pasará a Escriturada y ya no podrá trasladarse.'}
        </p>
        <label
          htmlFor='fecha-escritura'
          className='mb-1 block text-xs font-semibold text-slate-500 dark:text-slate-400'
        >
          Fecha de escritura
        </label>
        <input
          id='fecha-escritura'
          type='date'
          value={sinFecha ? '' : fecha}
          disabled={sinFecha}
          onChange={e => setFecha(e.target.value)}
          max={getTodayDateString()}
          className='w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#c62828] focus:outline-none focus:ring-2 focus:ring-[#c62828]/20 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white'
        />
        <label className='mb-4 mt-1 flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm text-slate-700 dark:text-slate-200'>
          <input
            type='checkbox'
            checked={sinFecha}
            onChange={e => setSinFecha(e.target.checked)}
            className='h-4 w-4 accent-[#c62828]'
          />
          No sé la fecha, la agrego después
        </label>
        <div className='flex gap-2'>
          <button
            onClick={onClose}
            disabled={guardando}
            className='flex-1 rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
          >
            Cancelar
          </button>
          <button
            onClick={() => void handleConfirmar()}
            disabled={(!sinFecha && !fecha) || guardando}
            className='flex-1 rounded-lg bg-[#c62828] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#a81f22] disabled:opacity-50'
          >
            {guardando ? 'Guardando...' : 'Confirmar'}
          </button>
        </div>
      </div>
    </div>
  )
}
