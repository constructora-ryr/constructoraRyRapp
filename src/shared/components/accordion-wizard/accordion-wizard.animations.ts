/**
 * Animaciones para el Accordion Wizard
 * Constantes de Framer Motion reutilizadas en todos los componentes
 */

/** Sin animar el alto: así las listas desplegables no quedan recortadas */
export const sectionExpandAnim = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.2, ease: 'easeOut' as const },
}

export const fieldStaggerAnim = (i: number) => ({
  initial: { opacity: 0, y: 10 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.05, duration: 0.2 },
  },
})

export const errorShakeAnim = {
  animate: { x: [0, -5, 5, -3, 3, 0] },
  transition: { duration: 0.3 },
}
