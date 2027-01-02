import { useCallback, useEffect, useState } from 'react'
import { storage } from '@/services/storage'

const STORAGE_KEY = 'savedServices'

export function useSavedServices(): {
  saved: string[]
  toggle: (id: string) => void
  isSaved: (id: string) => boolean
} {
  const [saved, setSaved] = useState<string[]>(() => storage.get<string[]>(STORAGE_KEY, []))

  useEffect(() => {
    const handleChange = (event: Event) => {
      const detail = (event as CustomEvent<string[]>).detail
      if (Array.isArray(detail)) setSaved(detail)
    }
    window.addEventListener('patafundi:savedServices', handleChange)
    return () => window.removeEventListener('patafundi:savedServices', handleChange)
  }, [])

  const persist = useCallback((next: string[]) => {
    storage.set(STORAGE_KEY, next)
    setSaved(next)
    window.dispatchEvent(new CustomEvent('patafundi:savedServices', { detail: next }))
  }, [])

  const toggle = useCallback(
    (id: string) => {
      const current = storage.get<string[]>(STORAGE_KEY, [])
      persist(current.includes(id) ? current.filter((item) => item !== id) : [...current, id])
    },
    [persist],
  )

  const isSaved = useCallback((id: string) => saved.includes(id), [saved])

  return { saved, toggle, isSaved }
}
