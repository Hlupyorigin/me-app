import type { Locale } from './types'

const LOCALE_KEY = 'me.locale'

export function detectLocale(): Locale {
  const stored = window.localStorage.getItem(LOCALE_KEY)

  if (stored === 'sk' || stored === 'en') {
    return stored
  }

  const browserLang = navigator.language.toLowerCase()
  return browserLang.startsWith('sk') ? 'sk' : 'en'
}

export function saveLocale(locale: Locale) {
  window.localStorage.setItem(LOCALE_KEY, locale)
}

export function readStoredLocale(): Locale | null {
  const stored = window.localStorage.getItem(LOCALE_KEY)
  return stored === 'sk' || stored === 'en' ? stored : null
}
