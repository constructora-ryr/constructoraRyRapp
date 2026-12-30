'use client'

/**
 * Vista del dashboard: solo presenta. Los datos y permisos llegan de
 * dashboard-content.tsx.
 */

import { MotionConfig, motion } from 'framer-motion'
import {
  AlertTriangle,
  Handshake,
  Home,
  Landmark,
  ShieldCheck,
  Undo2,
} from 'lucide-react'

import type { DashboardStatsData } from '../hooks/useDashboardStats'
import {
  formatCOPCompact,
  getContextoFecha,
  pctChange,
} from '../utils/dashboard-format'
import { resumirDevoluciones } from '../utils/devoluciones'

import { ClientesCard } from './ClientesCard'
import { DashboardHero, type HeroAction } from './DashboardHero'
import { DevolucionesPanel } from './DevolucionesPanel'
import { KpiCard, type KpiCardProps, type KpiDelta } from './KpiCard'
import { ProyectosCard } from './ProyectosCard'
import { RecaudoChart } from './RecaudoChart'
import { UltimosAbonos } from './UltimosAbonos'

export interface DashboardPermisos {
  proyectos: boolean
  viviendas: boolean
  clientes: boolean
  abonos: boolean
  negociaciones: boolean
  renuncias: boolean
}

interface DashboardViewProps {
  stats: DashboardStatsData
  loading: boolean
  error: boolean
  onReintentar: () => void
  permisos: DashboardPermisos
  nombre: string
  rol: string
  actions: HeroAction[]
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05, delayChildren: 0.02 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring' as const, stiffness: 120, damping: 15 },
  },
}

// Clases completas para que Tailwind las detecte. Con 3 en celular o tableta,
// la primera ocupa toda la fila para no dejar un hueco
const KPI_COLS: Record<number, string> = {
  1: '',
  2: 'grid-cols-2',
  3: 'grid-cols-2 lg:grid-cols-3 [&>*:first-child]:col-span-2 lg:[&>*:first-child]:col-span-1',
  4: 'grid-cols-2 lg:grid-cols-4',
}

function deltaPct(
  actual: number,
  anterior: number,
  mesAnterior: string
): KpiDelta | undefined {
  const pct = pctChange(actual, anterior)
  if (pct === null) return undefined
  const redondeado = Math.round(pct)
  return {
    label: `${redondeado > 0 ? '+' : ''}${redondeado}% vs ${mesAnterior}`,
    direction: redondeado > 0 ? 'up' : redondeado < 0 ? 'down' : 'flat',
  }
}

function deltaAbs(
  actual: number,
  anterior: number,
  mesAnterior: string
): KpiDelta {
  const diff = actual - anterior
  return {
    label:
      diff === 0
        ? `igual que ${mesAnterior}`
        : `${diff > 0 ? '+' : ''}${diff} vs ${mesAnterior}`,
    direction: diff > 0 ? 'up' : diff < 0 ? 'down' : 'flat',
  }
}

export function DashboardView({
  stats: s,
  loading,
  error,
  onReintentar,
  permisos,
  nombre,
  rol,
  actions,
}: DashboardViewProps) {
  const { saludo, fechaHoy, mesActual, mesAnterior } = getContextoFecha()
  const f = s.finanzas

  const vendidas = s.viviendas.total - s.viviendas.disponibles
  const pctVendidas =
    s.viviendas.total > 0 ? Math.round((vendidas / s.viviendas.total) * 100) : 0

  const { listas, enEspera } = resumirDevoluciones(s.alertas)
  const textoEnEspera = `${formatCOPCompact(enEspera.monto)} en espera de dinero`

  // Cada KPI se muestra solo si el usuario puede ver su módulo: RLS devolvería
  // ceros y un "$0" engaña más que no mostrarlo
  const kpis: Array<Omit<KpiCardProps, 'loading'>> = []
  if (permisos.negociaciones) {
    kpis.push(
      {
        label: 'Cartera por cobrar',
        value: f.carteraPendiente,
        format: formatCOPCompact,
        montoCompleto: true,
        sub: `en ${f.negociacionesActivas} ${f.negociacionesActivas === 1 ? 'negociación activa' : 'negociaciones activas'}`,
        icon: Landmark,
        tono: 'marca',
        href: permisos.clientes ? '/clientes' : undefined,
      },
      {
        // Asignada = negociación nueva del mes (traslados no cuentan);
        // saldada = negociación completada (pagada al 100%) en el mes
        label: `Viviendas asignadas en ${mesActual}`,
        value: f.ventasMes,
        delta: deltaAbs(f.ventasMes, f.ventasMesAnterior, mesAnterior),
        sub: `${f.saldadasMes ?? 0} ${(f.saldadasMes ?? 0) === 1 ? 'saldada' : 'saldadas'} este mes`,
        icon: Handshake,
        tono: 'carbon',
        href: permisos.clientes ? '/clientes' : undefined,
      }
    )
  }
  if (permisos.viviendas) {
    kpis.push({
      label: 'Viviendas disponibles',
      value: s.viviendas.disponibles,
      sub: `de ${s.viviendas.total} creadas · ${pctVendidas}% vendido`,
      icon: Home,
      progreso: pctVendidas,
      tono: 'carbon',
      href: '/viviendas',
    })
  }
  if (permisos.negociaciones || permisos.renuncias) {
    kpis.push(
      listas.total > 0
        ? {
            label: 'Por devolver a clientes',
            value: listas.monto,
            format: formatCOPCompact,
            montoCompleto: true,
            sub: `${listas.total} ${listas.total === 1 ? 'lista' : 'listas'} para pagar${enEspera.total > 0 ? ` · ${textoEnEspera}` : ''}`,
            icon: Undo2,
            tono: 'aviso',
          }
        : {
            label: 'Devoluciones por pagar',
            value: 0,
            sub:
              enEspera.total > 0
                ? textoEnEspera
                : 'No le debemos dinero a ningún cliente',
            icon: ShieldCheck,
            tono: 'exito',
          }
    )
  }

  return (
    <MotionConfig reducedMotion='user'>
      <div className='custom-scrollbar min-h-full bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-slate-900 dark:text-white'>
        <div className='px-4 py-6 sm:px-6 lg:py-8'>
          <motion.div
            variants={containerVariants}
            initial='hidden'
            animate='visible'
            className='mx-auto max-w-[1400px] space-y-4 lg:space-y-6 min-[1800px]:max-w-[1760px]'
          >
            <DashboardHero
              saludo={saludo}
              nombre={nombre}
              rol={rol}
              fechaHoy={fechaHoy}
              actions={actions}
            >
              {permisos.abonos ? (
                <RecaudoChart
                  loading={loading}
                  data={s.recaudoMensual}
                  actual={{
                    mes: mesActual,
                    valor: f.recaudoMes,
                    abonos: f.abonosMes,
                    delta: deltaPct(
                      f.recaudoMes,
                      f.recaudoMesAnterior,
                      mesAnterior
                    ),
                    anterior: { mes: mesAnterior, valor: f.recaudoMesAnterior },
                  }}
                  canNavigate={permisos.abonos}
                />
              ) : null}
            </DashboardHero>

            {error && (
              <div className='flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300'>
                <span className='flex items-center gap-2'>
                  <AlertTriangle className='h-4 w-4 shrink-0' />
                  No se pudieron cargar las estadísticas del dashboard.
                </span>
                <button
                  type='button'
                  onClick={onReintentar}
                  className='font-medium underline-offset-2 hover:underline'
                >
                  Reintentar
                </button>
              </div>
            )}

            {/* Indicadores: una sola franja; las líneas son el fondo visto por
                la separación de 1px */}
            {kpis.length > 0 && (
              <motion.div
                variants={itemVariants}
                className={`grid gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 shadow-sm dark:border-slate-700 dark:bg-slate-700 dark:shadow-none [&>*]:min-w-0 ${KPI_COLS[kpis.length]}`}
              >
                {kpis.map(kpi => (
                  <KpiCard
                    key={
                      kpi.icon === Undo2 || kpi.icon === ShieldCheck
                        ? 'devoluciones'
                        : kpi.label
                    }
                    {...kpi}
                    loading={loading}
                  />
                ))}
              </motion.div>
            )}

            {/* La columna izquierda define la altura de la fila; "Últimos abonos"
                se ajusta a ella (absolute + scroll interno) para que ambas
                columnas terminen en la misma línea */}
            <div className='grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-6 [&>*]:min-w-0'>
              <div
                className={`flex flex-col gap-4 lg:gap-6 ${permisos.abonos ? 'lg:col-span-2' : 'lg:col-span-3'}`}
              >
                {!loading && listas.total + enEspera.total > 0 ? (
                  <DevolucionesPanel
                    alertas={s.alertas}
                    permisos={{
                      clientes: permisos.clientes,
                      renuncias: permisos.renuncias,
                    }}
                  />
                ) : null}
                <ProyectosCard
                  loading={loading}
                  proyectos={s.proyectos}
                  canNavigate={permisos.proyectos}
                />
                <ClientesCard
                  loading={loading}
                  clientes={s.clientes}
                  canNavigate={permisos.clientes}
                />
              </div>
              {permisos.abonos && (
                <div className='lg:relative'>
                  <div className='lg:absolute lg:inset-0'>
                    <UltimosAbonos
                      loading={loading}
                      abonos={s.ultimosAbonos ?? []}
                      canNavigate={permisos.abonos}
                    />
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </MotionConfig>
  )
}
