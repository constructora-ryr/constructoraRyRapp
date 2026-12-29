'use client'

import {
  Building2,
  Contact,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  PhoneCall,
  Send,
} from 'lucide-react'

import { formatTelefono } from '@/lib/utils/format.utils'
import type { Cliente } from '@/modules/clientes/types'
import {
  AccionRapida,
  FilaDato,
  ListaDatos,
  TarjetaDetalle,
} from '@/shared/components/detalle'

/** Solo dígitos; agrega el indicativo de Colombia a celulares de 10 dígitos */
function numeroWhatsApp(telefono: string) {
  const d = telefono.replace(/\D/g, '')
  return d.length === 10 ? `57${d}` : d
}

function FilaTelefono({
  label,
  telefono,
}: {
  label: string
  telefono?: string | null
}) {
  return (
    <FilaDato
      icon={Phone}
      tono='azul'
      label={label}
      acciones={
        telefono ? (
          <>
            <AccionRapida
              icon={PhoneCall}
              tono='azul'
              label='Llamar'
              href={`tel:${telefono.replace(/\s/g, '')}`}
            />
            <AccionRapida
              icon={MessageCircle}
              tono='verde'
              label='Escribir por WhatsApp'
              href={`https://wa.me/${numeroWhatsApp(telefono)}`}
              externo
            />
          </>
        ) : undefined
      }
    >
      {telefono ? (
        <span className='tabular-nums'>{formatTelefono(telefono)}</span>
      ) : null}
    </FilaDato>
  )
}

export function ContactoUbicacionCard({ cliente }: { cliente: Cliente }) {
  const ciudad = [cliente.ciudad, cliente.departamento]
    .filter(Boolean)
    .join(', ')
  const ubicacion = [cliente.direccion, ciudad].filter(Boolean).join(', ')

  return (
    <TarjetaDetalle icon={Contact} titulo='Contacto y ubicación'>
      <ListaDatos>
        <FilaTelefono label='Teléfono principal' telefono={cliente.telefono} />
        <FilaTelefono
          label='Teléfono alternativo'
          telefono={cliente.telefono_alternativo}
        />
        <FilaDato
          icon={Mail}
          tono='violeta'
          label='Correo electrónico'
          acciones={
            cliente.email ? (
              <AccionRapida
                icon={Send}
                tono='violeta'
                label='Enviar correo'
                href={`mailto:${cliente.email}`}
              />
            ) : undefined
          }
        >
          {cliente.email ? (
            <span className='break-all'>{cliente.email}</span>
          ) : null}
        </FilaDato>
        <FilaDato
          icon={MapPin}
          tono='marca'
          label='Dirección'
          acciones={
            ubicacion ? (
              <AccionRapida
                icon={Navigation}
                tono='marca'
                label='Ver en Google Maps'
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ubicacion)}`}
                externo
              />
            ) : undefined
          }
        >
          {cliente.direccion}
        </FilaDato>
        <FilaDato icon={Building2} tono='naranja' label='Ciudad'>
          {ciudad}
        </FilaDato>
      </ListaDatos>
    </TarjetaDetalle>
  )
}
