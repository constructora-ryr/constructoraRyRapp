'use client'

/**
 * Menú en celular y tablet: barra superior fija con el logo y un cajón que
 * entra desde la izquierda.
 */

import * as Dialog from '@radix-ui/react-dialog'
import { Menu } from 'lucide-react'

import Image from 'next/image'
import Link from 'next/link'

import { cn } from '@/shared/utils/helpers'

import { BOTON_ICONO } from './SidebarHeader'
import { SidebarPanel, type SidebarPanelProps } from './SidebarPanel'

interface SidebarMovilProps
  extends Omit<SidebarPanelProps, 'isExpanded' | 'enCajon' | 'onToggle'> {
  abierto: boolean
  setAbierto: (abierto: boolean) => void
}

export function SidebarMovil({
  abierto,
  setAbierto,
  ...panel
}: SidebarMovilProps) {
  return (
    // No modal: si hay cambios sin guardar, el aviso sale encima del cajón y
    // debe poder tocarse
    <Dialog.Root open={abierto} onOpenChange={setAbierto} modal={false}>
      <div className='flex h-14 shrink-0 items-center gap-2 border-b border-slate-200 bg-white px-2 dark:border-slate-800 dark:bg-slate-900 lg:hidden'>
        <Dialog.Trigger asChild>
          <button
            type='button'
            aria-label='Abrir menú'
            className={cn(BOTON_ICONO, 'h-11 w-11')}
          >
            <Menu className='h-5 w-5' />
          </button>
        </Dialog.Trigger>
        <Link href='/' aria-label='Ir al dashboard'>
          <Image
            src={panel.logoSrc}
            alt='Constructora RyR'
            width={150}
            height={34}
            className='h-auto w-[150px]'
            priority
          />
        </Link>
      </div>

      <Dialog.Portal>
        {abierto ? (
          <div
            aria-hidden
            className='fixed inset-0 z-40 bg-slate-950/50 animate-in fade-in-0 lg:hidden'
          />
        ) : null}
        <Dialog.Content
          aria-describedby={undefined}
          onOpenAutoFocus={e => {
            // Sin esto el foco va al buscador y abre el teclado del celular
            e.preventDefault()
            ;(e.currentTarget as HTMLElement).focus()
          }}
          className='fixed inset-y-0 left-0 z-40 w-[min(19rem,86vw)] shadow-xl outline-none duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left motion-reduce:animate-none lg:hidden'
        >
          <Dialog.Title className='sr-only'>Menú</Dialog.Title>
          <SidebarPanel
            {...panel}
            isExpanded
            enCajon
            onToggle={() => setAbierto(false)}
          />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
