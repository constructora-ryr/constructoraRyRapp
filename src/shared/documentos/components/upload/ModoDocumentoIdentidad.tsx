'use client'

/**
 * Deja clara la diferencia entre los dos caminos de subida de un cliente:
 * - "Subir cédula" (`esCedula`): trámite oficial que habilita asignar
 *   vivienda. Encabezado fijo.
 * - Subida general: para todo lo demás (pareja, soportes, cartas…). Nunca
 *   cuenta como la cédula. Solo mientras falta la cédula se avisa y se
 *   ofrece ir al trámite correcto; después, sin aviso.
 */

import { FolderUp, IdCard } from 'lucide-react'

import { BotonSecundario } from '@/shared/components/list-page/BotonesEncabezado'

export function ModoDocumentoIdentidad({
  esCedula,
  onSubirCedula,
}: {
  esCedula: boolean
  /** Solo si el cliente aún no tiene cédula: cambia al trámite oficial */
  onSubirCedula?: () => void
}) {
  if (esCedula) {
    return (
      <div className='flex items-start gap-3 rounded-xl bg-slate-100 p-4 dark:bg-slate-700/40'>
        <IdCard className='mt-0.5 h-6 w-6 flex-shrink-0 text-[#c62828] dark:text-red-400' />
        <div className='min-w-0'>
          <p className='text-[15px] font-bold text-slate-900 dark:text-white'>
            Documento de identidad del cliente
          </p>
          <p className='text-sm leading-relaxed text-slate-700 dark:text-slate-300'>
            Sube la cédula o el pasaporte <strong>del titular</strong>, por
            ambas caras si es posible. Quedará como su documento oficial y{' '}
            <strong>habilitará la asignación de vivienda</strong>.
          </p>
        </div>
      </div>
    )
  }

  // Con la cédula ya cargada no hay confusión posible: sin aviso
  if (!onSubirCedula) return null

  return (
    <div className='flex flex-col gap-3 rounded-xl bg-slate-100 p-4 dark:bg-slate-700/40 sm:flex-row sm:items-center'>
      <FolderUp className='h-6 w-6 flex-shrink-0 text-slate-500 dark:text-slate-400' />
      <div className='min-w-0 flex-1'>
        <p className='text-[15px] font-bold text-slate-900 dark:text-white'>
          Otros documentos del cliente
        </p>
        <p className='text-sm leading-relaxed text-slate-700 dark:text-slate-300'>
          Para documentos de su pareja, soportes, cartas o cualquier otro
          archivo. Lo que subas aquí no cuenta como la cédula del cliente.
        </p>
      </div>
      <BotonSecundario icon={IdCard} onClick={onSubirCedula}>
        Subir la cédula del cliente
      </BotonSecundario>
    </div>
  )
}
