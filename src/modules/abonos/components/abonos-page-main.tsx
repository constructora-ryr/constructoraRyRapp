'use client'

/**
 * Registrar abono: elegir el cliente que va a pagar. Mismo lenguaje que el
 * listado de recibos (/abonos): cabecera con las etapas del pago (que son
 * también el filtro) y la búsqueda, franja con lo que falta por cobrar y la
 * tabla de clientes.
 * La lógica de filtros vive en useNegociacionesList.
 */

import { motion } from 'framer-motion'
import {
  CircleDashed,
  CreditCard,
  Hourglass,
  Rocket,
  Users,
} from 'lucide-react'

import { useRouter } from 'next/navigation'

import { getShortId } from '@/lib/utils/slug.utils'
import {
  CabeceraLista,
  formatCOP,
  ListaSkeleton,
  ListSearchToolbar,
  type EstadoFiltroOpcion,
} from '@/shared/components/list-page'
import { EmptyState } from '@/shared/components/ui/EmptyState'
import { FilterDropdown } from '@/shared/components/ui/filter-dropdown'
import { NoResults } from '@/shared/components/ui/NoResults'

import {
  UMBRAL_AVANZADO,
  useNegociacionesList,
  type EtapaPago,
} from '../hooks/useNegociacionesList'
import type { NegociacionConAbonos } from '../types'

import { ClientesPorAbonarTabla } from './lista/ClientesPorAbonarTabla'
import { ResumenDinero, ResumenDineroSkeleton } from './lista/ResumenDinero'

export function AbonosPageMain() {
  const router = useRouter()
  const {
    negociaciones,
    negociacionesFiltradas,
    proyectosDisponibles,
    conteos,
    porcentajeCartera,
    busqueda,
    setBusqueda,
    proyectoFiltro,
    setProyectoFiltro,
    etapa,
    setEtapa,
    hayFiltros,
    limpiarFiltros,
    isLoading,
    estadisticas,
  } = useNegociacionesList()

  const abrirCliente = (n: NegociacionConAbonos) =>
    router.push(`/abonos/${getShortId(n.cliente.id)}`)

  // Los conteos de la cabecera son también el filtro de etapa
  const opcionesEtapa: EstadoFiltroOpcion<EtapaPago>[] = [
    {
      value: 'todos',
      label: 'Todos',
      count: conteos.todos,
      icon: Users,
      gradient: 'from-[#d42f2f] to-[#8e1620]',
      text: 'text-[#c62828] dark:text-red-400',
    },
    {
      value: 'sin_abonos',
      label: 'Sin abonos',
      count: conteos.sin_abonos,
      icon: CircleDashed,
      gradient: 'from-rose-500 to-pink-600',
      text: 'text-rose-700 dark:text-rose-400',
    },
    {
      value: 'en_curso',
      label: 'Pagando',
      count: conteos.en_curso,
      icon: Hourglass,
      gradient: 'from-amber-400 to-orange-500',
      text: 'text-amber-700 dark:text-amber-400',
    },
    {
      value: 'avanzados',
      label: `Más del ${UMBRAL_AVANZADO}%`,
      count: conteos.avanzados,
      icon: Rocket,
      gradient: 'from-emerald-500 to-teal-600',
      text: 'text-emerald-700 dark:text-emerald-400',
    },
  ]

  const total = negociacionesFiltradas.length
  const resultado =
    total === negociaciones.length
      ? `${total} cliente${total !== 1 ? 's' : ''}`
      : `${total} de ${negociaciones.length} clientes`

  return (
    <div className='min-h-screen bg-slate-50 dark:bg-slate-900'>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.15 }}
        className='mx-auto max-w-[1400px] space-y-4 px-4 py-6 sm:px-6 lg:space-y-6 lg:py-8 min-[1800px]:max-w-[1760px]'
      >
        <CabeceraLista
          titulo='Registrar abono'
          subtitulo='Elige el cliente que va a pagar'
          volver={{ label: 'Abonos', href: '/abonos' }}
          ariaLabel='Filtrar clientes por etapa del pago'
          opciones={opcionesEtapa}
          seleccionado={etapa}
          onSeleccionar={setEtapa}
        >
          <ListSearchToolbar
            value={busqueda}
            onChange={setBusqueda}
            placeholder='Buscar por nombre, cédula o vivienda (A1, Mz. B 6)…'
            resultado={resultado}
            onLimpiar={hayFiltros ? limpiarFiltros : undefined}
          >
            {proyectosDisponibles.length > 1 && (
              <FilterDropdown
                value={proyectoFiltro}
                placeholder='Todos los proyectos'
                allValue='todos'
                options={[
                  { value: 'todos', label: 'Todos los proyectos' },
                  ...proyectosDisponibles.map(p => ({ value: p, label: p })),
                ]}
                onChange={setProyectoFiltro}
              />
            )}
          </ListSearchToolbar>
        </CabeceraLista>

        {isLoading ? (
          <ResumenDineroSkeleton />
        ) : negociaciones.length > 0 ? (
          <ResumenDinero
            ariaLabel='Avance de la cartera'
            etiqueta='Por cobrar'
            valor={formatCOP(estadisticas.saldoPendiente)}
            detalle={`de ${formatCOP(estadisticas.totalVentas)} vendidos`}
          >
            <div
              aria-hidden
              className='h-2.5 overflow-hidden rounded-[4px] bg-slate-200 dark:bg-slate-700'
            >
              <div
                className='h-full rounded-[4px] bg-gradient-to-r from-emerald-500 to-green-600'
                style={{ width: `${Math.min(porcentajeCartera, 100)}%` }}
              />
            </div>
            <p className='mt-2.5 text-[13px] tabular-nums text-slate-600 dark:text-slate-400'>
              <span className='font-semibold text-emerald-700 dark:text-emerald-400'>
                {formatCOP(estadisticas.totalAbonado)}
              </span>{' '}
              recaudado, {porcentajeCartera}% de la cartera
            </p>
          </ResumenDinero>
        ) : null}

        {isLoading ? (
          <ListaSkeleton />
        ) : total === 0 ? (
          negociaciones.length === 0 ? (
            <EmptyState
              icon={CreditCard}
              title='No hay clientes por abonar'
              description='Los clientes con una vivienda asignada y saldo pendiente aparecerán aquí para registrar sus pagos'
            />
          ) : (
            <NoResults
              moduleName='abonos'
              onLimpiarFiltros={limpiarFiltros}
              mensaje='No hay clientes que coincidan con los filtros aplicados'
            />
          )
        ) : (
          <ClientesPorAbonarTabla
            negociaciones={negociacionesFiltradas}
            onAbrir={abrirCliente}
          />
        )}
      </motion.div>
    </div>
  )
}
