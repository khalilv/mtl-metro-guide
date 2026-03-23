import { useState, useRef, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { getAllStationNames, getLinesForStation } from '../utils/router'
import type { Line } from '../utils/types'

const LINE_COLOR: Record<Line, string> = {
  green: '#008C4F',
  orange: '#E6531D',
  blue: '#003DA5',
  yellow: '#F5D800',
}

const ALL_STATIONS = getAllStationNames().sort()

interface Props {
  value: string
  onChange: (station: string) => void
  placeholder?: string
  id?: string
}

export default function StationPicker({ value, onChange, placeholder, id }: Props) {
  const { t } = useTranslation()
  const [query, setQuery] = useState(value)
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Keep query in sync if value changes externally (e.g. swap)
  useEffect(() => {
    setQuery(value)
  }, [value])

  const filtered = query.trim()
    ? ALL_STATIONS.filter(s => s.toLowerCase().includes(query.toLowerCase().trim()))
    : ALL_STATIONS

  function select(station: string) {
    onChange(station)
    setQuery(station)
    setOpen(false)
  }

  function handleInput(e: React.ChangeEvent<HTMLInputElement>) {
    setQuery(e.target.value)
    setOpen(true)
    if (!e.target.value) onChange('')
  }

  function handleFocus() {
    setOpen(true)
    inputRef.current?.select()
  }

  // Close on outside click
  useEffect(() => {
    function onPointerDown(e: PointerEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
        // Reset query to last valid value
        setQuery(value)
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [value])

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Escape') {
      setOpen(false)
      setQuery(value)
    }
  }

  return (
    <div ref={containerRef} className="relative w-full">
      <input
        ref={inputRef}
        id={id}
        type="text"
        value={query}
        onChange={handleInput}
        onFocus={handleFocus}
        onKeyDown={handleKeyDown}
        placeholder={placeholder ?? t('selectStation')}
        autoComplete="off"
        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-base shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
      />
      {open && filtered.length > 0 && (
        <ul className="absolute z-50 mt-1 max-h-64 w-full overflow-y-auto rounded-xl border border-gray-200 bg-white shadow-lg">
          {filtered.map(station => (
            <li key={station}>
              <button
                type="button"
                onPointerDown={e => { e.preventDefault(); select(station) }}
                className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm hover:bg-gray-50 active:bg-gray-100"
              >
                <span className="flex-1 font-medium">{station}</span>
                <span className="flex gap-1">
                  {getLinesForStation(station).map(line => (
                    <span
                      key={line}
                      className="inline-block h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: LINE_COLOR[line] }}
                    />
                  ))}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
