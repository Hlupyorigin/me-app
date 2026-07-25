import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { detectLocale, saveLocale } from './locale'
import { LocaleContext } from './locale-context'
import { translations } from './translations'
import type { Locale } from './types'

type LocaleProviderProps = {
  children: ReactNode
}

export function LocaleProvider({ children }: LocaleProviderProps) {
  const [locale, setLocaleState] = useState<Locale>(detectLocale)

  const setLocale = useCallback((nextLocale: Locale) => {
    setLocaleState(nextLocale)
    saveLocale(nextLocale)
  }, [])

  const value = useMemo(
    () => ({
      locale,
      t: translations[locale],
      setLocale,
    }),
    [locale, setLocale],
  )

  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
}
