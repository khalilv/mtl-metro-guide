import { useState, useCallback } from 'react'

export interface Favorite {
  origin: string
  destination: string
}

const KEY = 'mtl_metro_favorites'

function load(): Favorite[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]')
  } catch {
    return []
  }
}

function save(entries: Favorite[]) {
  localStorage.setItem(KEY, JSON.stringify(entries))
}

export function useFavorites() {
  const [favorites, setFavorites] = useState<Favorite[]>(load)

  const isFavorite = useCallback(
    (origin: string, destination: string) =>
      favorites.some(f => f.origin === origin && f.destination === destination),
    [favorites]
  )

  const toggleFavorite = useCallback((origin: string, destination: string) => {
    setFavorites(prev => {
      const exists = prev.some(f => f.origin === origin && f.destination === destination)
      const next = exists
        ? prev.filter(f => !(f.origin === origin && f.destination === destination))
        : [{ origin, destination }, ...prev]
      save(next)
      return next
    })
  }, [])

  return { favorites, isFavorite, toggleFavorite }
}
