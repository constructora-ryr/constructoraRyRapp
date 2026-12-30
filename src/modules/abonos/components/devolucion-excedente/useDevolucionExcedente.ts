'use client'

import { useState } from 'react'

import { useQueryClient } from '@tanstack/react-query'

import { formatDateCompact, getTodayDateString } from '@/lib/utils/date.utils'

import type { MetodoDevolucion } from '../../utils/devolucion-excedente'

import { refrescarDevolucion } from './refrescar-devolucion'

type Campo = 'fecha' | 'comprobante' | 'envio'

interface UseDevolucionExcedenteProps {
  negociacionId: string
  /** Solo si es la devolución de un pago de más */
  pagoExcedenteId?: string
  monto: number
  /** Fecha de la promesa: no se devuelve antes de negociar */
  fechaMinima?: string
}

export function useDevolucionExcedente({
  negociacionId,
  pagoExcedenteId,
  monto,
  fechaMinima,
}: UseDevolucionExcedenteProps) {
  const queryClient = useQueryClient()
  const [fecha, setFecha] = useState(getTodayDateString)
  const [metodo, setMetodo] = useState<MetodoDevolucion>(
    'Transferencia bancaria'
  )
  const [numeroComprobante, setNumeroComprobante] = useState('')
  const [notas, setNotas] = useState('')
  const [comprobante, setComprobante] = useState<File | null>(null)

  const [procesando, setProcesando] = useState(false)
  const [errores, setErrores] = useState<Partial<Record<Campo, string>>>({})
  /** Ruta del comprobante guardado; con valor = ya quedó registrada */
  const [rutaGuardada, setRutaGuardada] = useState<string | null>(null)

  const limpiar = (campo: Campo) =>
    setErrores(e => ({ ...e, [campo]: undefined, envio: undefined }))

  const validar = () => {
    const nuevos: Partial<Record<Campo, string>> = {}
    if (!fecha) nuevos.fecha = 'Indica el día en que se devolvió el dinero'
    else if (fecha > getTodayDateString())
      nuevos.fecha = 'La fecha no puede ser futura'
    else if (fechaMinima && fecha < fechaMinima)
      nuevos.fecha = `No puede ser anterior a la promesa (${formatDateCompact(fechaMinima)})`
    if (!comprobante) nuevos.comprobante = 'Adjunta el comprobante'
    setErrores(nuevos)
    return Object.keys(nuevos).length === 0
  }

  const confirmar = async () => {
    if (procesando || !validar() || !comprobante) return
    setProcesando(true)
    try {
      const datos = new FormData()
      datos.append('negociacion_id', negociacionId)
      if (pagoExcedenteId) datos.append('pago_excedente_id', pagoExcedenteId)
      datos.append('monto', String(monto))
      datos.append('fecha', fecha)
      datos.append('metodo', metodo)
      // En efectivo el campo no se ve: no se envía lo que se alcanzó a escribir
      if (metodo !== 'Efectivo' && numeroComprobante.trim())
        datos.append('numero_comprobante', numeroComprobante.trim())
      if (notas.trim()) datos.append('notas', notas.trim())
      datos.append('comprobante', comprobante)

      const res = await fetch(
        '/api/negociaciones/procesar-devolucion-excedente',
        { method: 'POST', body: datos }
      )
      const cuerpo = (await res.json().catch(() => ({}))) as {
        error?: string
        comprobante_path?: string
      }
      if (!res.ok)
        throw new Error(cuerpo.error ?? 'No se pudo registrar la devolución')

      setRutaGuardada(cuerpo.comprobante_path ?? '')
      void refrescarDevolucion(queryClient)
    } catch (err) {
      setErrores({
        envio: err instanceof Error ? err.message : 'Error inesperado',
      })
    } finally {
      setProcesando(false)
    }
  }

  return {
    fecha,
    setFecha: (v: string) => {
      setFecha(v)
      limpiar('fecha')
    },
    metodo,
    setMetodo,
    numeroComprobante,
    setNumeroComprobante,
    notas,
    setNotas,
    comprobante,
    setComprobante: (archivo: File | null) => {
      setComprobante(archivo)
      limpiar('comprobante')
    },
    errores,
    procesando,
    rutaGuardada,
    confirmar,
  }
}
