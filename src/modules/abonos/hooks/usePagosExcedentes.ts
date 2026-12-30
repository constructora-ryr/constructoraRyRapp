'use client'

import { useQuery } from '@tanstack/react-query'

import { supabase } from '@/lib/supabase/client'

export interface PagoExcedente {
  id: string
  negociacion_id: string
  abono_id: string | null
  fuente_tipo: string | null
  monto_pagado: number
  monto_esperado: number
  monto_excedente: number
  /** 'anulado': el pago que lo originó se anuló o cambió de monto */
  estado: 'pendiente' | 'procesado' | 'anulado'
  fecha_procesado: string | null
  metodo_devolucion?: string | null
  numero_comprobante?: string | null
  comprobante_url: string | null
  notas: string | null
  created_at: string
}

/** Pagos por encima del saldo; la BD solo se los muestra a administradores */
export function usePagosExcedentes(negociacionId: string | undefined) {
  return useQuery({
    queryKey: ['pagos-excedentes', negociacionId],
    enabled: !!negociacionId,
    queryFn: async () => {
      if (!negociacionId) return []
      const { data, error } = await supabase
        .from('pagos_excedentes')
        .select('*')
        .eq('negociacion_id', negociacionId)
        .order('created_at', { ascending: false })

      if (error) throw error
      return (data ?? []) as PagoExcedente[]
    },
    staleTime: 30_000,
  })
}
