'use client'

/**
 * Renglón de una fuente de pago en el detalle de abonos: qué fuente es, cuánto
 * le falta y la acción para registrar el abono o el desembolso. Si faltan
 * documentos obligatorios, la acción es subirlos. Las ya cobradas usan el
 * mismo renglón, sin acción.
 * El crédito con la constructora muestra capital + intereses y su plan de
 * cuotas desplegable.
 */

import { useState } from 'react'

import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, FileWarning, Landmark, Plus, Upload } from 'lucide-react'

import { formatDateForDisplay } from '@/lib/utils/date.utils'
import { fuenteVisual } from '@/modules/abonos/components/lista/fuente-visual'
import type { FuentePagoConAbonos } from '@/modules/abonos/types'
import { CuotasCreditoTab } from '@/modules/fuentes-pago/components/CuotasCreditoTab'
import { ACCION_CABECERA, FichaIcono } from '@/shared/components/detalle'
import {
  BotonPrincipal,
  BotonSecundario,
  formatCOP,
  PagoLista,
} from '@/shared/components/list-page'
import {
  esCreditoConstructora as checkCreditoConstructora,
  esSubsidioCajaCompensacion as checkSubsidioCaja,
  esSubsidioMiCasaYa as checkSubsidioMCY,
} from '@/shared/constants/fuentes-pago.constants'
import { conPestana } from '@/shared/hooks/usePestanaUrl'
import { cn } from '@/shared/utils/helpers'

interface FuentePagoCardProps {
  fuente: FuentePagoConAbonos
  negociacionId: string
  clienteSlug?: string
  onRegistrarAbono: (fuente: FuentePagoConAbonos) => void
  onAbonoRegistrado?: () => void
  cuotasRefreshKey?: number
  /** Reserva la columna de la acción para que los avances queden alineados */
  conAccion?: boolean
  canCreate?: boolean
  validacion?: {
    puedeRegistrarAbono: boolean
    estaCompletamentePagada: boolean
    razonBloqueo?: string
    documentosObligatoriosPendientes?: number
    documentosPendientesNombres?: string[]
  }
}

const plural = (n: number, uno: string, varios: string) =>
  `${n} ${n === 1 ? uno : varios}`

export function FuentePagoCard({
  fuente,
  negociacionId,
  onRegistrarAbono,
  onAbonoRegistrado,
  cuotasRefreshKey,
  conAccion = true,
  canCreate,
  validacion,
  clienteSlug,
}: FuentePagoCardProps) {
  const { icon, tono } = fuenteVisual(fuente.tipo)
  const [cuotasAbiertas, setCuotasAbiertas] = useState(false)

  const completada = validacion?.estaCompletamentePagada ?? false
  const esDesembolsoUnico = fuente.permite_multiples_abonos === false
  const esCreditoConstructora = checkCreditoConstructora(fuente.tipo)
  const esSubsidio =
    checkSubsidioMCY(fuente.tipo) || checkSubsidioCaja(fuente.tipo)
  const docsPendientes = validacion?.documentosObligatoriosPendientes ?? 0
  const docsNombres = validacion?.documentosPendientesNombres ?? []
  const bloqueadoPorDocs = docsPendientes > 0
  // Sin permiso para registrar = cierre financiero descuadrado (lo avisa la página)
  const hayDescuadre = !canCreate
  const conSaldo = fuente.saldo_pendiente > 0

  const pct =
    fuente.monto_aprobado > 0
      ? Math.min((fuente.monto_recibido / fuente.monto_aprobado) * 100, 100)
      : 0
  const puedeAbonar =
    canCreate &&
    (validacion?.puedeRegistrarAbono ?? true) &&
    !completada &&
    conSaldo &&
    !bloqueadoPorDocs

  // Crédito con la constructora: capital vs intereses
  const capital = esCreditoConstructora
    ? (fuente.capital_para_cierre ?? fuente.monto_aprobado)
    : null
  const intereses =
    capital !== null ? Math.max(0, fuente.monto_aprobado - capital) : 0

  const irADocumentos = clienteSlug
    ? { href: conPestana(`/clientes/${clienteSlug}`, 'documentos') }
    : null

  const referencia = !fuente.numero_referencia
    ? null
    : esSubsidio
      ? `Acta ${fuente.numero_referencia}${fuente.fecha_acta ? ` del ${formatDateForDisplay(fuente.fecha_acta)}` : ''}`
      : `Ref. ${fuente.numero_referencia}`
  const detalle = [
    fuente.entidad,
    referencia,
    capital !== null && intereses > 0
      ? `Capital ${formatCOP(capital)} + intereses ${formatCOP(intereses)}`
      : null,
    !completada && fuente.monto_recibido > 0
      ? `${formatCOP(fuente.monto_recibido)} ${esDesembolsoUnico ? 'desembolsados' : 'recibidos'}`
      : null,
  ].filter(Boolean)

  // Si el cierre está descuadrado, lo avisa la página
  const faltanDocs = bloqueadoPorDocs && !hayDescuadre && conSaldo

  return (
    <li className='py-3.5'>
      <div
        className={cn(
          'grid items-center gap-x-8 gap-y-3',
          conAccion
            ? 'lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_14rem]'
            : 'lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]'
        )}
      >
        <div className='flex min-w-0 items-center gap-3'>
          <FichaIcono icon={icon} tono={tono} />
          <div className='min-w-0'>
            <h3 className='text-sm font-semibold leading-snug text-slate-900 dark:text-white'>
              {fuente.tipo}
            </h3>
            {detalle.length > 0 ? (
              <p className='text-[13px] tabular-nums leading-snug text-slate-600 dark:text-slate-400'>
                {detalle.join(' · ')}
              </p>
            ) : null}
            {esCreditoConstructora ? (
              <button
                type='button'
                onClick={() => setCuotasAbiertas(v => !v)}
                aria-expanded={cuotasAbiertas}
                className={cn(ACCION_CABECERA, '-ml-2.5')}
              >
                {cuotasAbiertas
                  ? 'Ocultar plan de cuotas'
                  : 'Ver plan de cuotas'}
                <ChevronDown
                  className={cn(
                    'h-4 w-4 transition-transform',
                    cuotasAbiertas && 'rotate-180'
                  )}
                />
              </button>
            ) : null}
          </div>
        </div>

        <PagoLista
          valorTotal={fuente.monto_aprobado}
          saldo={completada ? 0 : fuente.saldo_pendiente}
          porcentaje={Math.floor(pct)}
        />

        {puedeAbonar ? (
          <BotonPrincipal
            variante='marca'
            icon={esDesembolsoUnico ? Landmark : Plus}
            onClick={() => onRegistrarAbono(fuente)}
          >
            {esDesembolsoUnico ? 'Registrar desembolso' : 'Registrar abono'}
          </BotonPrincipal>
        ) : faltanDocs && irADocumentos ? (
          <BotonSecundario icon={Upload} href={irADocumentos.href}>
            Subir documentos
          </BotonSecundario>
        ) : null}
      </div>

      {faltanDocs ? (
        <p className='mt-3 flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2 text-[13px] leading-snug text-slate-700 dark:bg-amber-500/10 dark:text-slate-300'>
          <FileWarning
            aria-hidden
            className='h-4 w-4 flex-shrink-0 text-amber-600 dark:text-amber-400'
          />
          <span>
            <span className='font-semibold text-slate-900 dark:text-white'>
              Para registrar este {esDesembolsoUnico ? 'desembolso' : 'abono'}{' '}
              {docsPendientes === 1 ? 'falta' : 'faltan'}{' '}
              {plural(
                docsPendientes,
                'documento obligatorio',
                'documentos obligatorios'
              )}
              {docsNombres.length > 0 ? ': ' : ''}
            </span>
            {docsNombres.join(', ')}
          </span>
        </p>
      ) : null}

      <AnimatePresence initial={false}>
        {esCreditoConstructora && cuotasAbiertas ? (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className='overflow-hidden'
          >
            <div className='mt-3 border-t border-slate-200 pt-4 dark:border-slate-700/60'>
              <CuotasCreditoTab
                fuentePagoId={fuente.id}
                negociacionId={negociacionId}
                montoFuente={fuente.monto_aprobado}
                onPagoCuotaRegistrado={onAbonoRegistrado}
                refreshKey={cuotasRefreshKey}
                readonly
              />
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </li>
  )
}
