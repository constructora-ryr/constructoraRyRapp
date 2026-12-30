'use client'

/**
 * Valor que se puede editar en línea (lápiz → input → Guardar).
 * Maneja su propio estado de edición y guardado: reemplaza los pares
 * editando/valor/guardando que vivían en la pestaña Negociación.
 */

import { useState, type ReactNode } from 'react'

import { Check, Loader2, Pencil, Trash2, X } from 'lucide-react'
import { toast } from 'sonner'

interface CampoEditableProps {
  /** Contenido en modo lectura */
  children: ReactNode
  /** Si es false, solo se muestra el valor */
  editable: boolean
  tipo: 'date' | 'dinero'
  /** Valor con el que arranca el input (YYYY-MM-DD o número en texto) */
  valorInicial: string
  ariaLabel: string
  /** Última fecha permitida (YYYY-MM-DD) */
  max?: string
  /** Recibe el valor ya validado (YYYY-MM-DD o número) */
  onGuardar: (valor: string | number) => Promise<void>
  /** Deja el dato sin registrar; pide confirmar. Sin esto no se ofrece */
  onBorrar?: () => Promise<void>
}

export function CampoEditable({
  children,
  editable,
  tipo,
  valorInicial,
  ariaLabel,
  max,
  onGuardar,
  onBorrar,
}: CampoEditableProps) {
  const [editando, setEditando] = useState(false)
  const [valor, setValor] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [confirmandoBorrar, setConfirmandoBorrar] = useState(false)

  const guardar = async () => {
    let limpio: string | number = valor
    if (tipo === 'dinero') {
      const n = parseFloat(valor.replace(/\D/g, ''))
      if (isNaN(n) || n < 0) {
        toast.error('Ingresa un valor válido')
        return
      }
      limpio = n
    } else if (!valor) {
      toast.error('Selecciona una fecha válida')
      return
    } else if (max && valor > max) {
      toast.error('La fecha no puede ser futura')
      return
    }
    await ejecutar(() => onGuardar(limpio))
  }

  const ejecutar = async (accion: () => Promise<void>) => {
    setGuardando(true)
    try {
      await accion()
      setEditando(false)
    } catch (err) {
      toast.error('Error al actualizar', {
        description: err instanceof Error ? err.message : 'Error desconocido',
      })
    } finally {
      setGuardando(false)
    }
  }

  if (editando && confirmandoBorrar && onBorrar) {
    return (
      <span
        role='group'
        aria-label={`Borrar: ${ariaLabel}`}
        className='inline-flex flex-wrap items-center gap-1.5'
      >
        <span className='w-full text-sm font-medium'>¿Borrar esta fecha?</span>
        <button
          type='button'
          autoFocus
          onClick={() => setConfirmandoBorrar(false)}
          disabled={guardando}
          className='h-10 rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700'
        >
          No
        </button>
        <button
          type='button'
          onClick={() => void ejecutar(onBorrar)}
          disabled={guardando}
          className='inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#c62828] px-3 text-sm font-semibold text-white hover:bg-[#a81f22] disabled:opacity-50'
        >
          {guardando ? (
            <Loader2 className='h-4 w-4 animate-spin' />
          ) : (
            <Trash2 className='h-4 w-4' />
          )}
          Sí, borrar
        </button>
      </span>
    )
  }

  if (editando) {
    return (
      <span className='inline-flex flex-wrap items-center gap-1.5'>
        <input
          aria-label={ariaLabel}
          autoFocus
          type={tipo === 'date' ? 'date' : 'text'}
          inputMode={tipo === 'dinero' ? 'numeric' : undefined}
          placeholder={tipo === 'dinero' ? 'Ej: 18000000' : undefined}
          max={max}
          value={valor}
          disabled={guardando}
          onChange={e => setValor(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter') void guardar()
            if (e.key === 'Escape') setEditando(false)
          }}
          className='h-10 w-40 rounded-lg border border-slate-400 bg-white px-2.5 text-[15px] font-medium tabular-nums text-slate-900 focus:border-[#c62828] focus:outline-none focus:ring-2 focus:ring-[#c62828]/25 dark:border-slate-500 dark:bg-slate-900 dark:text-white'
        />
        <button
          type='button'
          onClick={() => void guardar()}
          disabled={guardando}
          aria-label='Guardar'
          className='flex h-10 w-10 items-center justify-center rounded-lg bg-[#c62828] text-white hover:bg-[#a81f22] disabled:opacity-50'
        >
          {guardando ? (
            <Loader2 className='h-4 w-4 animate-spin' />
          ) : (
            <Check className='h-4 w-4' />
          )}
        </button>
        <button
          type='button'
          onClick={() => setEditando(false)}
          disabled={guardando}
          aria-label='Cancelar'
          className='flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700'
        >
          <X className='h-4 w-4' />
        </button>
        {onBorrar ? (
          <button
            type='button'
            onClick={() => setConfirmandoBorrar(true)}
            disabled={guardando}
            aria-label={`Borrar: ${ariaLabel}`}
            title='Borrar la fecha'
            className='flex h-10 w-10 items-center justify-center rounded-lg text-[#c62828] hover:bg-red-50 disabled:opacity-50 dark:text-red-400 dark:hover:bg-red-950/40'
          >
            <Trash2 className='h-4 w-4' />
          </button>
        ) : null}
      </span>
    )
  }

  return (
    <span className='inline-flex items-center gap-1'>
      <span className='tabular-nums'>{children}</span>
      {editable && (
        <button
          type='button'
          aria-label={`Editar: ${ariaLabel}`}
          title='Editar'
          onClick={() => {
            setValor(valorInicial)
            setConfirmandoBorrar(false)
            setEditando(true)
          }}
          className='relative flex h-6 w-6 items-center justify-center rounded-md text-slate-500 transition-colors before:absolute before:-inset-2 hover:bg-slate-100 hover:text-[#c62828] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c62828] dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white'
        >
          <Pencil className='h-3.5 w-3.5' />
        </button>
      )}
    </span>
  )
}
