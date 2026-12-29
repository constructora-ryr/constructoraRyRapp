'use client'

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

import { AnimatePresence, motion } from 'framer-motion'
import { Building2, Check, ChevronDown, Search, X } from 'lucide-react'
import { createPortal } from 'react-dom'

interface EntidadOption {
  value: string
  label: string
}

interface EntidadComboboxProps {
  opciones: EntidadOption[]
  value: string
  onChange: (value: string) => void
  onSelectOption?: (opt: EntidadOption) => void
  disabled?: boolean
  loading?: boolean
  placeholder?: string
  error?: boolean
}

interface DropdownPos {
  top: number
  left: number
  width: number
  openUpward: boolean
}

export function EntidadCombobox({
  opciones,
  value,
  onChange,
  onSelectOption,
  disabled = false,
  loading = false,
  placeholder = 'Buscar entidad...',
  error = false,
}: EntidadComboboxProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [highlightedIndex, setHighlightedIndex] = useState(0)
  const [dropdownPos, setDropdownPos] = useState<DropdownPos | null>(null)
  const [isMounted, setIsMounted] = useState(false)

  const wrapperRef = useRef<HTMLDivElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  const selectedOption = useMemo(
    () => opciones.find(o => o.label === value || o.value === value),
    [opciones, value]
  )

  const filtered = useMemo(() => {
    if (!searchTerm) return opciones
    const term = searchTerm.toLowerCase().trim()
    return opciones.filter(o => o.label.toLowerCase().includes(term))
  }, [opciones, searchTerm])

  useEffect(() => {
    setHighlightedIndex(0)
  }, [searchTerm])

  useEffect(() => {
    if (isOpen && listRef.current) {
      const el = listRef.current.children[highlightedIndex] as HTMLElement
      el?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    }
  }, [highlightedIndex, isOpen])

  const updatePosition = useCallback(() => {
    if (!wrapperRef.current) return
    const rect = wrapperRef.current.getBoundingClientRect()
    const DROPDOWN_MAX_H = 288
    const GAP = 6
    const spaceBelow = window.innerHeight - rect.bottom - GAP
    const openUpward = spaceBelow < DROPDOWN_MAX_H && rect.top > spaceBelow

    setDropdownPos({
      top: openUpward ? rect.top - DROPDOWN_MAX_H - GAP : rect.bottom + GAP,
      left: rect.left,
      width: rect.width,
      openUpward,
    })
  }, [])

  // useLayoutEffect garantiza que dropdownPos se calcula ANTES del primer paint
  useLayoutEffect(() => {
    if (!isOpen) return
    updatePosition()
    window.addEventListener('scroll', updatePosition, true)
    window.addEventListener('resize', updatePosition)
    return () => {
      window.removeEventListener('scroll', updatePosition, true)
      window.removeEventListener('resize', updatePosition)
    }
  }, [isOpen, updatePosition])

  const handleSelect = (opt: EntidadOption) => {
    onChange(opt.label)
    onSelectOption?.(opt)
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
        setHighlightedIndex(prev => Math.min(prev + 1, filtered.length - 1))
        break
      case 'ArrowUp':
        e.preventDefault()
        setHighlightedIndex(prev => Math.max(prev - 1, 0))
        break
      case 'Enter':
        e.preventDefault()
        if (filtered[highlightedIndex]) handleSelect(filtered[highlightedIndex])
        break
      case 'Escape':
        e.preventDefault()
        setIsOpen(false)
        setSearchTerm('')
        break
    }
  }

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        wrapperRef.current?.contains(e.target as Node) ||
        dropdownRef.current?.contains(e.target as Node)
      )
        return
      setIsOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const borderColor = error
    ? 'border-red-500 dark:border-red-600 focus-within:ring-red-500/20'
    : isOpen
      ? 'border-[#c62828] ring-2 ring-[#c62828]/20 dark:border-red-400'
      : 'border-slate-300 dark:border-slate-600 focus-within:border-[#c62828] focus-within:ring-2 focus-within:ring-[#c62828]/20'

  return (
    <div ref={wrapperRef} className='relative'>
      {/* Trigger */}
      <div
        className={`flex min-h-11 w-full items-center rounded-lg border bg-white transition-all duration-200 dark:bg-slate-900 ${borderColor} ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
      >
        <Search className='ml-3 h-4 w-4 flex-shrink-0 text-slate-500 dark:text-slate-400' />
        <input
          ref={inputRef}
          type='text'
          value={isOpen ? searchTerm : (selectedOption?.label ?? '')}
          onChange={e => {
            setSearchTerm(e.target.value)
            if (!isOpen) setIsOpen(true)
          }}
          onFocus={() => {
            setIsOpen(true)
            setSearchTerm('')
          }}
          onKeyDown={handleKeyDown}
          placeholder={loading ? 'Cargando...' : placeholder}
          disabled={disabled || loading}
          className='min-w-0 flex-1 bg-transparent px-2 py-2 text-base text-slate-900 outline-none placeholder:text-slate-500 dark:text-white dark:placeholder:text-slate-500 sm:text-sm'
        />
        <div className='flex items-center gap-0.5 pr-2'>
          {value && !disabled && (
            <button
              type='button'
              onClick={handleClear}
              className='rounded p-1.5 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800'
            >
              <X className='h-3.5 w-3.5 text-slate-500 dark:text-slate-400' />
            </button>
          )}
          <button
            type='button'
            onClick={() => !disabled && setIsOpen(!isOpen)}
            disabled={disabled}
            className='rounded p-1.5 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800'
          >
            <ChevronDown
              className={`h-3.5 w-3.5 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
            />
          </button>
        </div>
      </div>

      {/* Dropdown via portal — escapa overflow-y-auto del modal */}
      {isMounted &&
        createPortal(
          <AnimatePresence>
            {isOpen && !disabled && dropdownPos && (
              <motion.div
                key='entidad-dropdown'
                ref={dropdownRef}
                initial={{ opacity: 0, y: dropdownPos.openUpward ? 4 : -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: dropdownPos.openUpward ? 4 : -4 }}
                transition={{ duration: 0.12 }}
                style={{
                  position: 'fixed',
                  top: dropdownPos.top,
                  left: dropdownPos.left,
                  width: dropdownPos.width,
                  zIndex: 99999,
                }}
                className='overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl dark:border-slate-600 dark:bg-slate-800'
              >
                {filtered.length > 0 ? (
                  <>
                    <div className='border-b border-slate-100 bg-slate-50 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900'>
                      <p className='text-xs text-slate-600 dark:text-slate-400'>
                        {filtered.length} entidad
                        {filtered.length !== 1 ? 'es' : ''}
                      </p>
                    </div>
                    <div
                      ref={listRef}
                      className='max-h-[220px] overflow-y-auto p-1'
                    >
                      {filtered.map((opt, index) => {
                        const isSelected =
                          opt.label === value || opt.value === value
                        const isHighlighted = index === highlightedIndex
                        return (
                          <button
                            key={opt.value}
                            type='button'
                            onClick={() => handleSelect(opt)}
                            onMouseEnter={() => setHighlightedIndex(index)}
                            className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors ${
                              isSelected
                                ? 'bg-slate-100 dark:bg-slate-700'
                                : isHighlighted
                                  ? 'bg-slate-100 dark:bg-slate-700'
                                  : 'hover:bg-slate-50 dark:hover:bg-slate-700/60'
                            }`}
                          >
                            <Building2
                              className={`h-4 w-4 flex-shrink-0 ${isSelected ? 'text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-400'}`}
                            />
                            <span
                              className={`flex-1 text-sm ${isSelected ? 'font-semibold text-slate-900 dark:text-white' : 'font-medium text-slate-800 dark:text-slate-100'}`}
                            >
                              {opt.label}
                            </span>
                            {isSelected && (
                              <Check className='ml-auto h-4 w-4 flex-shrink-0 text-slate-900 dark:text-white' />
                            )}
                          </button>
                        )
                      })}
                    </div>
                  </>
                ) : (
                  <div className='p-4 text-center'>
                    <Building2 className='mx-auto mb-1 h-8 w-8 text-slate-300 dark:text-slate-600' />
                    <p className='text-[13px] text-slate-600 dark:text-slate-400'>
                      {searchTerm
                        ? 'No se encontraron entidades'
                        : 'Sin opciones'}
                    </p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  )
}
