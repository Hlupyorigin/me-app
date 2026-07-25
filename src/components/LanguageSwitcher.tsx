import { useLocale } from '../i18n/useLocale'
import type { Locale } from '../i18n/types'
import './LanguageSwitcher.css'

const LOCALES: Locale[] = ['sk', 'en']

type LanguageSwitcherProps = {
  variant?: 'floating' | 'inline'
}

export function LanguageSwitcher({ variant = 'floating' }: LanguageSwitcherProps) {
  const { locale, setLocale, t } = useLocale()

  return (
    <div
      className={`language-switcher language-switcher--${variant}`}
      role="group"
      aria-label={t.language.switchLabel}
    >
      <div className="language-switcher__track" data-locale={locale}>
        <span className="language-switcher__thumb" aria-hidden="true" />

        {LOCALES.map((option) => {
          const isActive = locale === option

          return (
            <button
              key={option}
              type="button"
              className={`language-switcher__option ${isActive ? 'active' : ''}`}
              aria-pressed={isActive}
              aria-label={t.language[option]}
              onClick={() => setLocale(option)}
            >
              {option.toUpperCase()}
            </button>
          )
        })}
      </div>
    </div>
  )
}
