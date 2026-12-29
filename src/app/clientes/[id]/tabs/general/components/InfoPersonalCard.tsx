'use client'

import {
  Cake,
  CalendarDays,
  HeartHandshake,
  IdCard,
  User,
  UserRound,
} from 'lucide-react'

import { calculateAge, formatDateCompact } from '@/lib/utils/date.utils'
import {
  formatearNumeroDocumento,
  SIGLAS_DOCUMENTO,
} from '@/lib/utils/documento.utils'
import { formatNombreApellido } from '@/lib/utils/string.utils'
import type { Cliente } from '@/modules/clientes/types'
import { ESTADOS_CIVILES } from '@/modules/clientes/types'
import {
  BotonCopiar,
  FilaDato,
  ListaDatos,
  TarjetaDetalle,
} from '@/shared/components/detalle'

export function InfoPersonalCard({ cliente }: { cliente: Cliente }) {
  const edad = cliente.fecha_nacimiento
    ? calculateAge(cliente.fecha_nacimiento)
    : null

  return (
    <TarjetaDetalle icon={UserRound} titulo='Información personal'>
      <ListaDatos>
        <FilaDato icon={User} tono='cian' label='Nombre completo'>
          {formatNombreApellido(cliente.nombres, cliente.apellidos)}
        </FilaDato>
        <FilaDato
          icon={IdCard}
          tono='azul'
          label={
            SIGLAS_DOCUMENTO[cliente.tipo_documento] ?? cliente.tipo_documento
          }
          acciones={
            <BotonCopiar
              valor={cliente.numero_documento}
              label='Copiar documento'
              mensaje='Documento copiado'
            />
          }
        >
          <span className='tabular-nums'>
            {formatearNumeroDocumento(cliente.numero_documento)}
          </span>
        </FilaDato>
        <FilaDato
          icon={HeartHandshake}
          tono='violeta'
          label='Estado civil'
          vacio='No indica'
        >
          {cliente.estado_civil ? ESTADOS_CIVILES[cliente.estado_civil] : null}
        </FilaDato>
        <FilaDato
          icon={Cake}
          tono='ambar'
          label='Fecha de nacimiento'
          vacio='No indica'
        >
          {cliente.fecha_nacimiento ? (
            <>
              {formatDateCompact(cliente.fecha_nacimiento)}
              {edad !== null ? (
                <span className='ml-2 inline-block whitespace-nowrap rounded-md bg-amber-100 px-1.5 text-[13px] font-semibold text-amber-900 dark:bg-amber-500/20 dark:text-amber-200'>
                  {edad} años
                </span>
              ) : null}
            </>
          ) : null}
        </FilaDato>
        <FilaDato icon={CalendarDays} tono='verde' label='Cliente desde'>
          {formatDateCompact(cliente.fecha_creacion)}
        </FilaDato>
      </ListaDatos>
    </TarjetaDetalle>
  )
}
