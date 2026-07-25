import { createContext } from 'react'
import type { Locale, Translations } from './types'

export type LocaleContextValue = {
  locale: Locale
  t: Translations
  setLocale: (locale: Locale) => void
}

export const LocaleContext = createContext<LocaleContextValue | null>(null)
