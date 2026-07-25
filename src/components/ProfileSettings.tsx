import { type FormEvent, useState } from 'react'
import { useLocale } from '../i18n/useLocale'
import type { UserProfileSettings } from '../lib/profile'

type ProfileSettingsProps = {
  initialSettings: UserProfileSettings
  isOpen: boolean
  onClose: () => void
  onSave: (settings: UserProfileSettings) => void
}

export function ProfileSettings({
  initialSettings,
  isOpen,
  onClose,
  onSave,
}: ProfileSettingsProps) {
  const { t } = useLocale()
  const [displayName, setDisplayName] = useState(initialSettings.displayName)
  const [geminiApiKey, setGeminiApiKey] = useState(initialSettings.geminiApiKey)
  const [showHelp, setShowHelp] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    onSave({
      displayName,
      geminiApiKey,
    })
  }

  if (!isOpen) {
    return null
  }

  return (
    <div className="profile-settings" role="dialog" aria-modal="true" aria-label={t.profile.settings}>
      <button className="profile-settings__scrim" type="button" onClick={onClose} aria-label={t.profile.close} />

      <form className="profile-settings__panel" onSubmit={handleSubmit}>
        <div className="profile-settings__header">
          <div>
            <p className="profile-settings__eyebrow">{t.profile.eyebrow}</p>
            <h2>{t.profile.settings}</h2>
          </div>
          <button className="profile-settings__close" type="button" onClick={onClose} aria-label={t.profile.close}>
            X
          </button>
        </div>

        <label className="profile-settings__field">
          {t.profile.displayName}
          <input
            type="text"
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            placeholder={t.profile.displayNamePlaceholder}
            required
          />
        </label>

        <label className="profile-settings__field">
          <span className="profile-settings__label-row">
            {t.profile.geminiApiKey}
            <button
              className="profile-settings__info"
              type="button"
              onClick={() => setShowHelp((current) => !current)}
              aria-expanded={showHelp}
              aria-label={t.profile.geminiHelpToggle}
            >
              i
            </button>
          </span>
          <input
            type="password"
            value={geminiApiKey}
            onChange={(event) => setGeminiApiKey(event.target.value)}
            placeholder={t.profile.geminiApiKeyPlaceholder}
            autoComplete="off"
          />
        </label>

        {showHelp && (
          <div className="profile-settings__help">
            <p>{t.profile.geminiHelpIntro}</p>
            <ol>
              <li>{t.profile.geminiHelpStep1}</li>
              <li>{t.profile.geminiHelpStep2}</li>
              <li>{t.profile.geminiHelpStep3}</li>
            </ol>
            <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer">
              {t.profile.geminiHelpLink}
            </a>
          </div>
        )}

        <div className="profile-settings__actions">
          <button className="profile-settings__secondary" type="button" onClick={onClose}>
            {t.profile.cancel}
          </button>
          <button className="profile-settings__primary" type="submit">
            {t.profile.save}
          </button>
        </div>
      </form>
    </div>
  )
}
