import { AlertCircle, ArrowRight } from 'lucide-react'

import type { DiffCampo } from '../../types/editar-abono.types'
import { modalAbonoStyles as s } from '../modal-registro-pago/ModalRegistroPago.styles'

/** Segundo paso de editar un abono: qué cambia y por qué */
export function ConfirmarCambios({
  diff,
  motivo,
  onMotivoChange,
  error,
}: {
  diff: DiffCampo[]
  motivo: string
  onMotivoChange: (valor: string) => void
  error: string | null
}) {
  const motivoCorto = motivo.trim().length > 0 && motivo.trim().length < 5

  return (
    <>
      <section>
        <h3 className={s.label}>
          {diff.length === 1
            ? 'Vas a cambiar 1 dato'
            : `Vas a cambiar ${diff.length} datos`}
        </h3>
        <dl className='divide-y divide-slate-200 rounded-lg border border-slate-200 dark:divide-slate-700/60 dark:border-slate-700/60'>
          {diff.map(d => (
            <div key={d.campo} className='px-3 py-2.5'>
              <dt className='text-[13px] text-slate-600 dark:text-slate-400'>
                {d.label}
              </dt>
              <dd className='mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm'>
                <del className='min-w-0 text-slate-600 [overflow-wrap:anywhere] dark:text-slate-400'>
                  <span className='sr-only'>Antes: </span>
                  {d.anterior}
                </del>
                <span className='flex min-w-0 items-start gap-2'>
                  <ArrowRight
                    aria-hidden
                    className='mt-0.5 h-4 w-4 flex-shrink-0 text-slate-500 dark:text-slate-400'
                  />
                  <ins className='min-w-0 font-semibold text-slate-900 no-underline [overflow-wrap:anywhere] dark:text-white'>
                    <span className='sr-only'>Ahora: </span>
                    {d.nuevo}
                  </ins>
                </span>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <div>
        <label htmlFor='motivo-edicion-abono' className={s.label}>
          Motivo del cambio <span className={s.obligatorio}>*</span>
        </label>
        <textarea
          id='motivo-edicion-abono'
          value={motivo}
          onChange={e => onMotivoChange(e.target.value)}
          rows={3}
          placeholder='Ej: el monto se digitó con un cero de más'
          className={`${motivoCorto ? s.inputError : s.input} resize-none`}
          autoFocus
        />
        {motivoCorto ? (
          <p className={s.error}>
            <AlertCircle className='mt-0.5 h-3.5 w-3.5 flex-shrink-0' />
            Escribe al menos 5 caracteres.
          </p>
        ) : (
          <p className={s.ayuda}>Queda guardado en el historial del cliente.</p>
        )}
      </div>

      {error ? (
        <div role='alert' className={s.avisoError}>
          <AlertCircle className='mt-0.5 h-4 w-4 flex-shrink-0' />
          <p>{error}</p>
        </div>
      ) : null}
    </>
  )
}
