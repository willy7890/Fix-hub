import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { ThemeMode } from '@/types/api'
import { storage } from '@/services/storage'

interface ThemeContextValue {
  theme: ThemeMode
  setTheme: (theme: ThemeMode) => void
  toggleTheme: () => void
  reducedMotion: boolean
  setReducedMotion: (value: boolean) => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>(() => storage.get<ThemeMode>('theme', 'dark'))
  const [reducedMotion, setReducedMotionState] = useState<boolean>(() =>
    storage.get<boolean>('reducedMotion', false),
  )

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next)
    storage.set('theme', next)
  }, [])

  const toggleTheme = useCallback(() => {
    setThemeState((current) => {
      const next: ThemeMode = current === 'dark' ? 'light' : 'dark'
      storage.set('theme', next)
      return next
    })
  }, [])

  const setReducedMotion = useCallback((value: boolean) => {
    setReducedMotionState(value)
    storage.set('reducedMotion', value)
  }, [])

  useEffect(() => {
    const root = document.documentElement
    root.setAttribute('data-theme', theme)
    root.dataset.reducedMotion = String(reducedMotion)
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    if (meta) meta.content = theme === 'dark' ? '#0B0F19' : '#F8FAFC'
  }, [theme, reducedMotion])

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, setTheme, toggleTheme, reducedMotion, setReducedMotion }),
    [theme, setTheme, toggleTheme, reducedMotion, setReducedMotion],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext)
  if (!context) throw new Error('useTheme must be used within ThemeProvider')
  return context
}
