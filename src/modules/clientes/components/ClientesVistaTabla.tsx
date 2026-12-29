'use client'

import { motion } from 'framer-motion'
import { Loader2 } from 'lucide-react'

import { ListaSkeleton } from '@/shared/components/list-page'

import type { ClienteResumen } from '../types'

import { ClientesTabla } from './ClientesTabla'

interface ClientesVistaTablaProps {
  clientes: ClienteResumen[]
  isLoading: boolean
  isFetching: boolean
  canEdit: boolean
  canDelete: boolean
  onVer: (cliente: ClienteResumen) => void
  onEditar: (cliente: ClienteResumen) => void
  onEliminar: (clienteId: string) => void
}

export function ClientesVistaTabla({
  clientes,
  isLoading,
  isFetching,
  canEdit,
  canDelete,
  onVer,
  onEditar,
  onEliminar,
}: ClientesVistaTablaProps) {
  if (isLoading && clientes.length === 0) {
    return <ListaSkeleton />
  }

  return (
    <div className='relative'>
      {isFetching && clientes.length > 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className='pointer-events-none absolute -top-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-lg bg-zinc-900 px-3 py-2 text-white shadow-lg dark:bg-white dark:text-zinc-900'
        >
          <Loader2 className='h-4 w-4 animate-spin' />
          <span className='text-xs font-medium'>Actualizando datos...</span>
        </motion.div>
      ) : null}

      <ClientesTabla
        clientes={clientes}
        onView={onVer}
        onEdit={canEdit ? onEditar : undefined}
        onDelete={canDelete ? onEliminar : undefined}
        canEdit={canEdit}
        canDelete={canDelete}
        initialSorting={[{ id: 'vivienda', desc: false }]}
      />
    </div>
  )
}
