'use client'

/**
 * Monograma "RR" del logo dibujado en vectores, para usarlo como fondo a gran
 * tamaño. Al entrar, cada pieza llega desde su lado y encaja una sola vez
 * (con movimiento reducido solo aparece).
 */

import { MotionConfig, motion } from 'framer-motion'

import { PIEZAS_MONOGRAMA } from './monograma-piezas'

export function MonogramaRyR({ className }: { className?: string }) {
  return (
    <MotionConfig reducedMotion='user'>
      <svg
        aria-hidden
        viewBox='461 0 1038 1116'
        fill='currentColor'
        overflow='visible'
        className={className}
      >
        {PIEZAS_MONOGRAMA.map((pieza, i) => (
          <motion.path
            key={pieza.id}
            d={pieza.d}
            initial={{ opacity: 0, ...pieza.desde }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            transition={{
              duration: 0.9,
              delay: 0.08 * i,
              ease: [0.16, 1, 0.3, 1],
            }}
          />
        ))}
      </svg>
    </MotionConfig>
  )
}
