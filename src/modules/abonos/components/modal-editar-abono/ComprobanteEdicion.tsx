'use client'

import { useRef } from 'react'

import { Eye, FileText, RefreshCw, Trash2, Undo2 } from 'lucide-react'

import { cn } from '@/shared/utils/helpers'

import { ComprobantePago } from '../modal-registro-pago/ComprobantePago'
import { modalAbonoStyles as s } from '../modal-registro-pago/ModalRegistroPago.styles'

const ACCION =
  'inline-flex h-10 items-center justify-center gap-1.5 rounded-lg px-2.5 text-sm font-semibold transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c62828] dark:hover:bg-slate-700'
const ACCION_TEXTO = `${ACCION} text-[#c62828] dark:text-red-400`

interface ComprobanteEdicionProps {
  comprobanteUrl: string | null
  nuevo: File | null
  onNuevoChange: (archivo: File | null) => void
  eliminar: boolean
  onEliminarChange: (eliminar: boolean) => void
}

/** Comprobante al editar: ver, reemplazar o quitar el que ya tiene */
export function ComprobanteEdicion({
  comprobanteUrl,
  nuevo,
  onNuevoChange,
  eliminar,
  onEliminarChange,
}: ComprobanteEdicionProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  if (!eliminar && (!comprobanteUrl || nuevo)) {
    return (
      <ComprobantePago
        modo='abono'
        obligatorio={false}
        archivo={nuevo}
        onArchivoChange={f => {
          onNuevoChange(f)
          onEliminarChange(false)
        }}
      />
    )
  }

  return (
    <div>
      <p className={s.label}>Comprobante del pago</p>
      {eliminar ? (
        <div className={cn(s.avisoAmbar, 'items-center py-1')}>
          <Trash2 className='h-4 w-4 flex-shrink-0' />
          <span className='flex-1'>Se quitará al guardar los cambios</span>
          <button
            type='button'
            onClick={() => onEliminarChange(false)}
            className={cn(ACCION, 'hover:bg-amber-100')}
          >
            <Undo2 className='h-4 w-4' />
            Deshacer
          </button>
        </div>
      ) : comprobanteUrl ? (
        <div className='flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-slate-300 py-1.5 pl-3 pr-1.5 dark:border-slate-700'>
          <span className='flex min-h-10 flex-1 items-center gap-2 whitespace-nowrap text-sm font-semibold text-slate-900 dark:text-white'>
            <FileText className='h-4 w-4 flex-shrink-0 text-slate-600 dark:text-slate-400' />
            Archivo actual
          </span>
          <span className='-ml-2.5 flex items-center sm:ml-0'>
            <a
              href={`/api/abonos/comprobante?path=${encodeURIComponent(comprobanteUrl)}`}
              target='_blank'
              rel='noopener noreferrer'
              className={ACCION_TEXTO}
            >
              <Eye className='h-4 w-4' />
              Ver
            </a>
            <button
              type='button'
              onClick={() => fileInputRef.current?.click()}
              className={ACCION_TEXTO}
            >
              <RefreshCw className='h-4 w-4' />
              Reemplazar
            </button>
            <button
              type='button'
              onClick={() => onEliminarChange(true)}
              aria-label='Quitar comprobante'
              title='Quitar comprobante'
              className={cn(
                ACCION,
                'w-10 px-0 text-slate-600 dark:text-slate-300'
              )}
            >
              <Trash2 className='h-4 w-4' />
            </button>
          </span>
          <input
            ref={fileInputRef}
            type='file'
            accept='image/jpeg,image/png,image/webp,application/pdf'
            className='hidden'
            onChange={e => {
              const f = e.target.files?.[0]
              if (f) onNuevoChange(f)
              e.target.value = ''
            }}
          />
        </div>
      ) : null}
    </div>
  )
}
