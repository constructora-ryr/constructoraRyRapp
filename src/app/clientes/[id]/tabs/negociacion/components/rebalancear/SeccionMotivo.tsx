'use client'

import { MessageSquare } from 'lucide-react'

import { FormSelect } from '@/shared/components/ui/form-select'

import { MOTIVOS_AJUSTE } from '../../hooks'

interface SeccionMotivoProps {
  motivo: string
  notas: string
  motivoRequiereNotas: boolean
  onMotivoChange: (v: string) => void
  onNotasChange: (v: string) => void
}

const textareaClass =
  'w-full resize-none rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#c62828] focus:outline-none focus:ring-2 focus:ring-[#c62828]/20 dark:border-slate-600 dark:bg-slate-700 dark:text-white dark:placeholder:text-slate-500'

export function SeccionMotivo({
  motivo,
  notas,
  motivoRequiereNotas,
  onMotivoChange,
  onNotasChange,
}: SeccionMotivoProps) {
  return (
    <div className='space-y-2 border-t border-slate-100 pt-2 dark:border-slate-700/50'>
      <label className='flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400'>
        <MessageSquare className='h-3.5 w-3.5' />
        Motivo del cambio <span className='text-red-400'>*</span>
      </label>

      <FormSelect
        value={motivo}
        onChange={e => onMotivoChange(e.target.value)}
        className='w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-[#c62828] focus:outline-none focus:ring-2 focus:ring-[#c62828]/20 dark:border-slate-600 dark:bg-slate-700 dark:text-white'
      >
        <option value=''>Seleccionar motivo...</option>
        {MOTIVOS_AJUSTE.map(m => (
          <option key={m} value={m}>
            {m}
          </option>
        ))}
      </FormSelect>

      {motivoRequiereNotas && (
        <textarea
          value={notas}
          onChange={e => onNotasChange(e.target.value)}
          placeholder='Describe el motivo del cambio... (requerido)'
          rows={2}
          className={textareaClass}
        />
      )}

      {motivo && !motivoRequiereNotas && (
        <textarea
          value={notas}
          onChange={e => onNotasChange(e.target.value)}
          placeholder='Notas adicionales (opcional)'
          rows={2}
          className={textareaClass}
        />
      )}
    </div>
  )
}
