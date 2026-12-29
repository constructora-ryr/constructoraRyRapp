'use client'

/**
 * Pestaña Información del proyecto: cada manzana con sus casas dibujadas por
 * estado y, debajo, la descripción y las fechas.
 */

import {
  Building2,
  CalendarCheck,
  CalendarDays,
  FileText,
  MapPin,
} from 'lucide-react'

import { Casita } from '@/components/marca/Casita'
import { formatDateCompact } from '@/lib/utils/date.utils'
import type { Manzana, Proyecto } from '@/modules/proyectos/types'
import {
  calcularInventario,
  partesInventario,
} from '@/modules/proyectos/utils/inventario'
import {
  CabeceraTarjeta,
  FilaDato,
  SUPERFICIE,
  TarjetaDetalle,
  VacioDetalle,
} from '@/shared/components/detalle'
import { cn } from '@/shared/utils/helpers'

function TarjetaManzana({ manzana }: { manzana: Manzana }) {
  const inv = calcularInventario([manzana])
  const partes = partesInventario(inv, true)

  return (
    <li className={cn(SUPERFICIE, 'flex flex-col overflow-hidden')}>
      <CabeceraTarjeta
        marca={manzana.nombre}
        titulo={`Manzana ${manzana.nombre}`}
        descripcion={
          <>
            {inv.porCrear > 0
              ? `${inv.creadas} de ${inv.total} creadas`
              : `${inv.creadas} ${inv.creadas === 1 ? 'casa' : 'casas'}`}
          </>
        }
        accion={
          <span className='text-sm font-bold tabular-nums text-slate-900 dark:text-white'>
            {inv.pct}%
            <span className='font-normal text-slate-600 dark:text-slate-400'>
              {' '}
              vendida
            </span>
          </span>
        }
      />

      <div className='flex flex-1 flex-col px-4 py-3.5 sm:px-5'>
        {inv.total > 0 ? (
          <div aria-hidden className='flex flex-wrap gap-1.5'>
            {partes.flatMap(p =>
              Array.from({ length: p.n }, (_, i) => (
                <Casita
                  key={`${p.id}-${i}`}
                  className={cn('h-5 w-5', p.color)}
                />
              ))
            )}
          </div>
        ) : null}

        <dl className='mt-auto grid grid-cols-2 gap-x-4 gap-y-1 pt-3 text-[13px]'>
          {partes
            .filter(p => p.id !== 'porCrear' || p.n > 0)
            .map(p => (
              <div key={p.id} className='flex items-center gap-1.5'>
                <Casita className={cn('h-3 w-3', p.color)} />
                <dd className='font-semibold tabular-nums text-slate-900 dark:text-white'>
                  {p.n}
                </dd>
                <dt className='text-slate-600 dark:text-slate-400'>
                  {p.label}
                </dt>
              </div>
            ))}
        </dl>
      </div>
    </li>
  )
}

export function GeneralTab({ proyecto }: { proyecto: Proyecto }) {
  return (
    <div className='space-y-4 lg:space-y-5'>
      {proyecto.manzanas.length > 0 ? (
        <ul className='grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(min(100%,19rem),1fr))] lg:gap-5'>
          {proyecto.manzanas.map(m => (
            <TarjetaManzana key={m.id} manzana={m} />
          ))}
        </ul>
      ) : (
        <VacioDetalle icon={Building2} titulo='El proyecto no tiene manzanas'>
          Agrégalas desde Editar para poder crear sus viviendas.
        </VacioDetalle>
      )}

      <TarjetaDetalle icon={FileText} titulo='Sobre el proyecto'>
        <p className='max-w-[75ch] whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-300'>
          {proyecto.descripcion || 'Sin descripción.'}
        </p>
        <dl className='mt-3 grid gap-x-6 border-t border-slate-200 pt-2 dark:border-slate-700/60 md:grid-cols-3'>
          <FilaDato icon={MapPin} tono='marca' label='Ubicación'>
            {proyecto.ubicacion}
          </FilaDato>
          <FilaDato
            icon={CalendarDays}
            tono='azul'
            label='Fecha de inicio'
            vacio='No especificada'
          >
            {proyecto.fechaInicio
              ? formatDateCompact(proyecto.fechaInicio)
              : null}
          </FilaDato>
          <FilaDato
            icon={CalendarCheck}
            tono='verde'
            label='Fin estimado'
            vacio='No especificado'
          >
            {proyecto.fechaFinEstimada
              ? formatDateCompact(proyecto.fechaFinEstimada)
              : null}
          </FilaDato>
        </dl>
      </TarjetaDetalle>
    </div>
  )
}
