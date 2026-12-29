import { cn } from '@/shared/utils/helpers'

/** Silueta de casa para leyendas y estados: el color va en className (bg-…) */
export function Casita({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        'inline-block h-3.5 w-3.5 flex-shrink-0 [clip-path:polygon(50%_0,100%_42%,100%_100%,0_100%,0_42%)]',
        className
      )}
    />
  )
}
