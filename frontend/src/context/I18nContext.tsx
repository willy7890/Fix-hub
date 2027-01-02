import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { en, sw } from '@/i18n/dictionary'
import type { TranslationKey } from '@/i18n/dictionary'
import type { Language } from '@/types/api'
import { storage } from '@/services/storage'

type TranslationParams = Record<string, string | number>

interface I18nContextValue {
  language: Language
  setLanguage: (language: Language) => void
  toggleLanguage: () => void
  t: (key: TranslationKey, params?: TranslationParams) => string
}

const I18nContext = createContext<I18nContextValue | null>(null)

const dictionaries: Record<Language, Record<TranslationKey, string>> = { en, sw }

function interpolate(template: string, params?: TranslationParams): string {
  if (!params) return template
  return template.replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = params[name]
    return value === undefined ? match : String(value)
  })
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => storage.get<Language>('language', 'en'))

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next)
    storage.set('language', next)
  }, [])

  const toggleLanguage = useCallback(() => {
    setLanguageState((current) => {
      const next: Language = current === 'en' ? 'sw' : 'en'
      storage.set('language', next)
      return next
    })
  }, [])

  const t = useCallback(
    (key: TranslationKey, params?: TranslationParams) =>
      interpolate(dictionaries[language][key] ?? en[key] ?? key, params),
    [language],
  )

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  const value = useMemo<I18nContextValue>(
    () => ({ language, setLanguage, toggleLanguage, t }),
    [language, setLanguage, toggleLanguage, t],
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n(): I18nContextValue {
  const context = useContext(I18nContext)
  if (!context) throw new Error('useI18n must be used within I18nProvider')
  return context
}
