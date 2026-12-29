/**
 * Cliente de la negociación vigente: quién es, cómo contactarlo y accesos a
 * su detalle y a sus abonos.
 */

'use client'

import { Mail, Phone, UserRound, Wallet } from 'lucide-react'

import Link from 'next/link'

import { formatTelefono } from '@/lib/utils/format.utils'
import { getShortId } from '@/lib/utils/slug.utils'
import type { Vivienda } from '@/modules/viviendas/types'
import { SUPERFICIE, TITULO_TARJETA } from '@/shared/components/detalle'
import { BotonSecundario } from '@/shared/components/list-page'
import { cn } from '@/shared/utils/helpers'

type ClienteVivienda = NonNullable<Vivienda['clientes']>

const contacto =
  'inline-flex min-h-8 min-w-0 items-center gap-1.5 underline-offset-4 hover:underline'

const iniciales = (nombre: string) =>
  nombre
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(p => p[0])
    .join('')
    .toUpperCase()

export function TarjetaCliente({
  cliente,
  puedeVerAbonos,
  className,
}: {
  cliente: ClienteVivienda
  puedeVerAbonos: boolean
  className?: string
}) {
  const id = getShortId(cliente.id)

  return (
    <section
      className={cn(
        SUPERFICIE,
        'flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:px-5',
        className
      )}
    >
      <div className='flex min-w-0 flex-1 items-center gap-3'>
        <span
          aria-hidden
          className='flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#d42f2f] to-[#8e1620] font-[family-name:var(--font-jakarta)] text-sm font-bold text-white'
        >
          {iniciales(cliente.nombre_completo)}
        </span>
        <div className='min-w-0 flex-1'>
          <p className='text-[13px] text-slate-600 dark:text-slate-400'>
            Comprador de esta casa
          </p>
          <Link
            href={`/clientes/${id}`}
            className={cn(
              TITULO_TARJETA,
              'block break-words transition-colors hover:text-[#c62828] dark:hover:text-red-400'
            )}
          >
            {cliente.nombre_completo}
          </Link>
          <div className='flex flex-wrap gap-x-4 text-[13px] text-slate-600 dark:text-slate-300'>
            {cliente.telefono ? (
              <a
                href={`tel:${cliente.telefono.replace(/\s/g, '')}`}
                className={contacto}
              >
                <Phone className='h-4 w-4 flex-shrink-0 text-blue-600 dark:text-blue-400' />
                {formatTelefono(cliente.telefono)}
              </a>
            ) : null}
            {cliente.email ? (
              <a href={`mailto:${cliente.email}`} className={contacto}>
                <Mail className='h-4 w-4 flex-shrink-0 text-violet-600 dark:text-violet-400' />
                <span className='min-w-0 break-all'>{cliente.email}</span>
              </a>
            ) : null}
          </div>
        </div>
      </div>
      <div className='flex flex-shrink-0 flex-wrap items-center gap-2'>
        <BotonSecundario icon={UserRound} href={`/clientes/${id}`}>
          Ver cliente
        </BotonSecundario>
        {puedeVerAbonos ? (
          <BotonSecundario icon={Wallet} href={`/abonos/${id}`}>
            Ver abonos
          </BotonSecundario>
        ) : null}
      </div>
    </section>
  )
}
