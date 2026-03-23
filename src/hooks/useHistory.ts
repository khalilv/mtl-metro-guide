import { useState, useCallback } from 'react'

export interface HistoryEntry {
  origin: string
  destination: string
  timestamp: number
}

const KEY = 'mtl_metro_history'
const MAX = 10

function load(): HistoryEntry[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]')
  } catch {
    return []
  }
}

function save(entries: HistoryEntry[]) {
  localStorage.setItem(KEY, JSON.stringify(entries))
}

export function useHistory() {
  const [history, setHistory] = useState<HistoryEntry[]>(load)

  const addEntry = useCallback((origin: string, destination: string) => {
    setHistory(prev => {
      const filtered = prev.filter(
        e => !(e.origin === origin && e.destination === destination)
      )
      const next = [{ origin, destination, timestamp: Date.now() }, ...filtered].slice(0, MAX)
      save(next)
      return next
    })
  }, [])

  const clearHistory = useCallback(() => {
    save([])
    setHistory([])
  }, [])

  return { history, addEntry, clearHistory }
}
