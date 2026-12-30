'use client'

import { useState } from 'react'

import { toast } from 'sonner'

import { useAuth } from '@/hooks/auth/useAuthQuery'
import { logger } from '@/lib/utils/logger'

/** Abre el estado de cuenta del cliente, listo para imprimir o guardar en PDF */
export function useEstadoCuentaPdf(negociacionId: string | undefined) {
  const { perfil } = useAuth()
  const [generando, setGenerando] = useState(false)

  const generar = async () => {
    if (!negociacionId || generando) return
    setGenerando(true)
    try {
      const [
        { abrirDocumento, fuentesDeTitulos },
        consulta,
        armado,
        plantilla,
      ] = await Promise.all([
        import('../documento-imprimible/ventana'),
        import('./consultar-estado-cuenta'),
        import('./armar-estado-cuenta'),
        import('./estado-cuenta-html'),
      ])
      await abrirDocumento(async () =>
        plantilla.construirEstadoCuentaHtml({
          datos: armado.armarEstadoCuenta(
            await consulta.consultarEstadoCuenta(negociacionId)
          ),
          emisor: perfil
            ? `${perfil.nombres} ${perfil.apellidos}`.trim()
            : undefined,
          logoUrl: `${window.location.origin}/images/logo1.png`,
          fuentesCss: fuentesDeTitulos(),
          ahora: new Date(),
        })
      )
    } catch (err) {
      logger.error('Error generando el estado de cuenta:', err)
      toast.error('No se pudo generar el estado de cuenta', {
        description: err instanceof Error ? err.message : 'Intenta nuevamente.',
      })
    } finally {
      setGenerando(false)
    }
  }

  return { generar, generando }
}
