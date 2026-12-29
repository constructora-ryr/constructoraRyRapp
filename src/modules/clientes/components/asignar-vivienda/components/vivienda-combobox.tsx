/**
 * Combobox con búsqueda para seleccionar viviendas
 *
 * ✅ Búsqueda inteligente: "A3" → Manzana A - Casa 3
 * ✅ Filtrado por manzana o número
 * ✅ Teclado accesible (Arrow keys, Enter, Escape)
 */

'use client'

import { useEffect, useMemo, useRef, useState } from 'react'

import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronDown, Home, Search, X } from 'lucide-react'

import { cn } from '@/lib/utils'
import {
  CAMPO,
  OPCION,
} from '@/shared/components/accordion-wizard/accordion-wizard.styles'

import type { ViviendaDetalle } from '../types'

interface ViviendaComboboxProps {
  viviendas: ViviendaDetalle[]
  value: string
  onChange: (viviendaId: string) => void
  disabled?: boolean
  placeholder?: string
  error?: boolean
}

export function ViviendaCombobox({
  viviendas,
  value,
  onChange,
  disabled = false,
  placeholder = 'Busca por manzana o número (ej: A3)',
  error = false,
}: ViviendaComboboxProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [highlightedIndex, setHighlightedIndex] = useState(0)

  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  // Vivienda seleccionada
  const selectedVivienda = useMemo(() => {
    return viviendas.find(v => v.id === value)
  }, [viviendas, value])

  // Filtrado inteligente
  const filteredViviendas = useMemo(() => {
    if (!searchTerm) return viviendas

    const term = searchTerm.toLowerCase().trim()

    return viviendas.filter(v => {
      const manzana = (v.manzana_nombre || '').toLowerCase()
      const numero = v.numero.toString()
      const fullText = `${manzana}${numero}` // "a3"
      const displayText = `manzana ${manzana} casa ${numero}` // "manzana a casa 3"

      // Búsqueda directa: "a3" encuentra Manzana A - Casa 3
      if (fullText.includes(term)) return true

      // Búsqueda con espacios: "a 3" o "manzana a"
      if (displayText.includes(term)) return true

      // Búsqueda solo por número: "3"
      if (numero.includes(term)) return true

      // Búsqueda solo por manzana: "a"
      if (manzana.includes(term)) return true

      return false
    })
  }, [viviendas, searchTerm])

  // Resetear highlight cuando cambia el filtro
  useEffect(() => {
    setHighlightedIndex(0)
  }, [searchTerm])

  // Scroll automático al item highlighted
  useEffect(() => {
    if (isOpen && listRef.current) {
      const highlightedElement = listRef.current.children[
        highlightedIndex
      ] as HTMLElement
      if (highlightedElement) {
        highlightedElement.scrollIntoView({
          block: 'nearest',
          behavior: 'smooth',
        })
      }
    }
  }, [highlightedIndex, isOpen])

  // Handlers
  const handleSelect = (viviendaId: string) => {
    onChange(viviendaId)
    setIsOpen(false)
    setSearchTerm('')
    setHighlightedIndex(0)
  }

  const handleClear = () => {
    onChange('')
    setSearchTerm('')
    setHighlightedIndex(0)
    inputRef.current?.focus()
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setHighlightedIndex(prev =>
          Math.min(prev + 1, filteredViviendas.length - 1)
        )
        break
      case 'ArrowUp':
        e.preventDefault()
        setHighlightedIndex(prev => Math.max(prev - 1, 0))
        break
      case 'Enter':
        e.preventDefault()
        if (filteredViviendas[highlightedIndex]) {
          handleSelect(filteredViviendas[highlightedIndex].id)
        }
        break
      case 'Escape':
        e.preventDefault()
        setIsOpen(false)
        setSearchTerm('')
        break
    }
  }

  // Cerrar al hacer click fuera
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        inputRef.current &&
        !inputRef.current.contains(e.target as Node) &&
        listRef.current &&
        !listRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className='relative'>
      {/* Input de búsqueda */}
      <div className='relative'>
        <Search className={CAMPO.icono} aria-hidden />

        <input
          ref={inputRef}
          type='text'
          value={
            isOpen
              ? searchTerm
              : selectedVivienda
                ? `Manzana ${selectedVivienda.manzana_nombre} - Casa ${selectedVivienda.numero}`
                : ''
          }
          onChange={e => {
            setSearchTerm(e.target.value)
            if (!isOpen) setIsOpen(true)
          }}
          onFocus={() => {
            setIsOpen(true)
            setSearchTerm('')
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          className={cn(
            CAMPO.control,
            CAMPO.conIcono,
            'pr-20',
            error && CAMPO.controlError
          )}
        />

        <div className='absolute right-1 top-1/2 flex -translate-y-1/2 items-center gap-1'>
          {value && !disabled && (
            <button
              onClick={handleClear}
              aria-label='Quitar la casa elegida'
              className='rounded-lg p-2 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800'
              type='button'
            >
              <X className='h-4 w-4 text-slate-500 dark:text-slate-400' />
            </button>
          )}

          <button
            onClick={() => setIsOpen(!isOpen)}
            aria-label='Ver las casas'
            disabled={disabled}
            className='rounded-lg p-2 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800'
            type='button'
          >
            <ChevronDown
              className={`h-4 w-4 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
            />
          </button>
        </div>
      </div>

      {/* Dropdown de resultados */}
      <AnimatePresence>
        {isOpen && !disabled && (
          <motion.div
            ref={listRef}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
            className='absolute z-50 mt-2 w-full overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl dark:border-slate-600 dark:bg-slate-800'
          >
            {filteredViviendas.length > 0 ? (
              <>
                {/* Contador de resultados */}
                <div className='border-b border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-900'>
                  <p className='text-[13px] text-slate-600 dark:text-slate-400'>
                    {filteredViviendas.length} vivienda
                    {filteredViviendas.length !== 1 ? 's' : ''} disponible
                    {filteredViviendas.length !== 1 ? 's' : ''}
                  </p>
                </div>
                <div className='max-h-[260px] overflow-y-auto p-2'>
                  {filteredViviendas.map((vivienda, index) => {
                    const isSelected = vivienda.id === value
                    const isHighlighted = index === highlightedIndex

                    return (
                      <button
                        key={vivienda.id}
                        onClick={() => handleSelect(vivienda.id)}
                        onMouseEnter={() => setHighlightedIndex(index)}
                        className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left transition-all ${
                          isHighlighted
                            ? 'bg-slate-100 dark:bg-slate-700'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-700/50'
                        }`}
                      >
                        <div className='flex items-center gap-3'>
                          <span
                            className={
                              isSelected ? OPCION.iconoElegido : OPCION.icono
                            }
                          >
                            <Home className='h-4 w-4' aria-hidden />
                          </span>

                          <div>
                            <p className='text-sm font-semibold text-slate-900 dark:text-white'>
                              {vivienda.manzana_nombre
                                ? `Manzana ${vivienda.manzana_nombre}`
                                : 'Sin manzana'}{' '}
                              - Casa {vivienda.numero}
                            </p>
                            <p className='text-[13px] text-slate-600 dark:text-slate-400'>
                              $
                              {vivienda.valor_total?.toLocaleString('es-CO') ||
                                '0'}
                            </p>
                          </div>
                        </div>

                        {isSelected && (
                          <Check className='h-5 w-5 flex-shrink-0 text-slate-900 dark:text-white' />
                        )}
                      </button>
                    )
                  })}
                </div>
              </>
            ) : (
              <div className='p-6 text-center'>
                <Home className='mx-auto mb-2 h-12 w-12 text-slate-300 dark:text-slate-600' />
                <p className='text-sm font-medium text-slate-600 dark:text-slate-400'>
                  {searchTerm
                    ? 'No se encontraron viviendas'
                    : 'No hay viviendas disponibles'}
                </p>
                {searchTerm && (
                  <p className='mt-1 text-[13px] text-slate-500 dark:text-slate-500'>
                    Intenta con otro término de búsqueda
                  </p>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
