/**
 * Marco de las pantallas de acceso (login, restablecer contraseña, sesión
 * cerrada): panel rojo de marca con el monograma gigante y corte diagonal,
 * como la barra del logo, junto a un formulario despejado. En celular el
 * panel queda como franja arriba.
 */

import type { ReactNode } from 'react'

import Image from 'next/image'

import { MonogramaRyR } from '@/components/marca/MonogramaRyR'

export function PantallaAuth({ children }: { children: ReactNode }) {
  return (
    <div className='grid min-h-dvh w-full grid-rows-[auto_1fr] bg-white dark:bg-[#0e0e11] lg:grid-cols-[1.2fr_1fr] lg:grid-rows-1'>
      {/* Panel de marca */}
      <aside className='relative h-44 sm:h-60 lg:h-auto lg:min-h-dvh'>
        <div className='absolute inset-0 overflow-hidden bg-gradient-to-br from-[#d42f2f] via-[#c62828] to-[#8e1620] [clip-path:polygon(0_0,100%_0,100%_calc(100%_-_3.5rem),0_calc(100%_-_0.75rem))] lg:[clip-path:polygon(0_0,calc(100%_-_1.5rem)_0,calc(100%_-_11.5rem)_100%,0_100%)]'>
          <MonogramaRyR className='absolute -right-6 -top-10 h-[150%] text-[#7d0f18]/35 lg:-top-[8%] lg:right-[2%] lg:h-[92%]' />

          <div className='absolute inset-x-0 top-0 p-6 sm:p-10 lg:bottom-0 lg:top-auto lg:p-14 2xl:p-20'>
            {/* Logo en blanco: su rojo original se perdería sobre el panel */}
            <Image
              src='/images/logo1-dark.png'
              alt='Constructora RyR Ltda.'
              width={7655}
              height={1747}
              priority
              sizes='(min-width: 1536px) 512px, (min-width: 1024px) 416px, 288px'
              className='h-auto w-60 brightness-0 invert sm:w-72 lg:w-[min(26rem,66%)] 2xl:w-[32rem]'
            />
            <p className='mt-3 text-sm font-medium text-white sm:text-lg lg:mt-6 xl:text-xl 2xl:text-2xl'>
              Sistema de gestión administrativa
            </p>
          </div>
        </div>

        {/* Barra paralela al corte: la segunda "R" del logo */}
        <span
          aria-hidden
          className='absolute inset-0 bg-zinc-900 [clip-path:polygon(0_calc(100%_-_0.375rem),100%_calc(100%_-_3.125rem),100%_calc(100%_-_2.75rem),0_100%)] dark:bg-white lg:[clip-path:polygon(calc(100%_-_0.75rem)_0,100%_0,calc(100%_-_10rem)_100%,calc(100%_-_10.75rem)_100%)]'
        />
      </aside>

      {/* Formulario */}
      <main className='flex flex-col px-5 sm:px-10'>
        <div className='flex flex-1 items-start justify-center py-6 sm:py-12 lg:items-center'>
          <div className='w-full max-w-md 2xl:max-w-lg'>{children}</div>
        </div>
        <footer className='pb-6 text-center text-xs text-zinc-500 dark:text-zinc-400'>
          © {new Date().getFullYear()} Constructora RyR Ltda.
        </footer>
      </main>
    </div>
  )
}

/** Encabezado del formulario: ícono de la marca, título y subtítulo */
export function EncabezadoAuth({
  titulo,
  subtitulo,
}: {
  titulo: string
  subtitulo: string
}) {
  return (
    <header className='mb-6 grid grid-cols-[auto_1fr] items-center gap-x-3 sm:mb-8 sm:block'>
      <div className='relative h-12 w-12 sm:mb-5 sm:h-14 sm:w-14 lg:mb-7 lg:h-16 lg:w-16'>
        <Image
          src='/images/logo2.png'
          alt=''
          fill
          sizes='64px'
          className='object-contain object-left dark:hidden'
        />
        <Image
          src='/images/logo2-dark.png'
          alt=''
          fill
          sizes='64px'
          className='hidden object-contain dark:block'
        />
      </div>
      <h1 className='text-balance font-[family-name:var(--font-jakarta)] text-2xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-3xl lg:text-4xl 2xl:text-5xl'>
        {titulo}
      </h1>
      <p className='col-span-2 mt-3 text-sm text-zinc-600 dark:text-zinc-400 sm:mt-2 sm:text-[15px] 2xl:text-base'>
        {subtitulo}
      </p>
    </header>
  )
}
