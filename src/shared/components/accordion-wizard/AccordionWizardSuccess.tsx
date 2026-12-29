/**
 * Confirmación tras guardar. Con `acciones` espera a que la persona elija a
 * dónde ir; sin ellas es un aviso breve y la página navega sola.
 * No se cierra con Esc ni tocando afuera: el registro ya se guardó y volver
 * al formulario lleno invitaría a guardarlo dos veces.
 */

'use client'

import * as Dialog from '@radix-ui/react-dialog'
import { Check } from 'lucide-react'

import Link from 'next/link'

import { cn } from '@/shared/utils/helpers'

import { BOTONES } from './accordion-wizard.styles'

/** Enlace a otra página, o acción en la misma (registrar otro) */
export type AccionExito =
  | { label: string; href: string }
  | { label: string; onClick: () => void }

interface AccordionWizardSuccessProps {
  isVisible: boolean
  /** Ej: "¡Cliente creado!" */
  title: string
  subtitle?: string
  /** La primera es la principal */
  acciones?: AccionExito[]
}

export function AccordionWizardSuccess({
  isVisible,
  title,
  subtitle,
  acciones = [],
}: AccordionWizardSuccessProps) {
  return (
    <Dialog.Root open={isVisible}>
      <Dialog.Portal>
        <Dialog.Overlay className='fixed inset-0 z-50 bg-zinc-900/50 duration-200 animate-in fade-in-0' />
        <Dialog.Content
          {...(subtitle ? {} : { 'aria-describedby': undefined })}
          onOpenAutoFocus={e => {
            // Radix se salta los enlaces: sin esto Enter elegiría la segunda
            const principal = (
              e.currentTarget as HTMLElement
            ).querySelector<HTMLElement>('a, button')
            if (!principal) return
            e.preventDefault()
            principal.focus()
          }}
          onEscapeKeyDown={e => e.preventDefault()}
          onPointerDownOutside={e => e.preventDefault()}
          onInteractOutside={e => e.preventDefault()}
          className='fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-white p-6 text-center shadow-2xl outline-none duration-200 animate-in fade-in-0 zoom-in-95 motion-reduce:animate-none dark:bg-slate-800'
        >
          <span className='mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600 text-white'>
            <Check className='h-6 w-6' strokeWidth={3} aria-hidden />
          </span>
          <Dialog.Title className='mt-4 font-[family-name:var(--font-jakarta)] text-xl font-bold tracking-tight text-slate-900 dark:text-white'>
            {title}
          </Dialog.Title>
          {subtitle ? (
            <Dialog.Description className='mt-1 break-words text-sm text-slate-600 dark:text-slate-400'>
              {subtitle}
            </Dialog.Description>
          ) : null}
          {acciones.length > 0 ? (
            <div className='mt-6 flex flex-col gap-2'>
              {acciones.map((accion, i) => {
                const clase = cn(
                  i === 0 ? BOTONES.principal : BOTONES.secundario,
                  'w-full'
                )
                return 'href' in accion ? (
                  <Link key={accion.label} href={accion.href} className={clase}>
                    {accion.label}
                  </Link>
                ) : (
                  <button
                    key={accion.label}
                    type='button'
                    onClick={accion.onClick}
                    className={clase}
                  >
                    {accion.label}
                  </button>
                )
              })}
            </div>
          ) : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
