import type { SummaryItem } from './accordion-wizard.types'

/** Resumen de un paso completado, en una línea; la etiqueta queda de tooltip */
export function AccordionWizardSummary({ items }: { items: SummaryItem[] }) {
  const visibles = items.filter(item => item.value != null && item.value !== '')
  if (visibles.length === 0) return null

  return (
    <p className='mt-0.5 line-clamp-3 break-words text-[13px] leading-snug text-slate-600 dark:text-slate-400 sm:line-clamp-2'>
      {visibles.map((item, i) => (
        <span key={item.label} title={item.label}>
          {i > 0 ? ' · ' : ''}
          {String(item.value)}
        </span>
      ))}
    </p>
  )
}
