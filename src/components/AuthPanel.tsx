import { type FormEvent, useState } from 'react'
import type { AuthForm, AuthMode } from '../types/app'
import { useLocale } from '../i18n/useLocale'
import { AuthError, registerUser, signInUser, type AuthUser } from '../lib/auth'

const emptyForm: AuthForm = {
  email: '',
  password: '',
  accessName: '',
}

type AuthPanelProps = {
  isVisible: boolean
  onClose: () => void
  onAuthenticated: (user: AuthUser) => void
}

export function AuthPanel({ isVisible, onClose, onAuthenticated }: AuthPanelProps) {
  const { t } = useLocale()
  const [authMode, setAuthMode] = useState<AuthMode>('sign-in')
  const [form, setForm] = useState(emptyForm)
  const [message, setMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  function updateField(field: keyof AuthForm, value: string) {
    setForm((currentForm) => ({
      ...currentForm,
      [field]: value,
    }))
    setMessage('')
  }

  function switchAuthMode(mode: AuthMode) {
    setAuthMode(mode)
    setMessage('')
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const cleanEmail = form.email.trim()
    const cleanAccessName = form.accessName.trim()

    if (authMode === 'sign-in' && (!cleanEmail || !form.password)) {
      setMessage(t.auth.errors.enter_credentials)
      return
    }

    if (authMode === 'sign-up' && (!cleanEmail || !form.password || !cleanAccessName)) {
      setMessage(t.auth.errors.fill_all_fields)
      return
    }

    if (authMode === 'sign-up' && form.password.length < 6) {
      setMessage(t.auth.errors.password_too_short)
      return
    }

    setMessage('')
    setIsSubmitting(true)

    try {
      const user = authMode === 'sign-in'
        ? await signInUser(cleanEmail, form.password)
        : await registerUser(cleanEmail, form.password, cleanAccessName)

      setForm(emptyForm)
      onAuthenticated(user)
    } catch (error) {
      if (error instanceof AuthError) {
        setMessage(t.auth.errors[error.code])
      } else {
        setMessage(t.auth.genericError)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="auth-panel" aria-label={t.auth.ariaLabel} aria-hidden={!isVisible}>
      <button
        className="auth-close"
        type="button"
        onClick={onClose}
        tabIndex={isVisible ? 0 : -1}
        aria-label={t.auth.backToHome}
      >
        X
      </button>

      <div className="auth-header">
        <p className="eyebrow">{t.auth.secureAccess}</p>
        <h2>{authMode === 'sign-in' ? t.auth.welcomeBack : t.auth.createAccount}</h2>
        <p>
          {authMode === 'sign-in'
            ? t.auth.signInDescription
            : t.auth.signUpDescription}
        </p>
      </div>

      <div className="auth-toggle" aria-label={t.auth.modeToggle}>
        <button
          className={authMode === 'sign-in' ? 'active' : ''}
          type="button"
          onClick={() => switchAuthMode('sign-in')}
          disabled={!isVisible}
        >
          {t.auth.signIn}
        </button>
        <button
          className={authMode === 'sign-up' ? 'active' : ''}
          type="button"
          onClick={() => switchAuthMode('sign-up')}
          disabled={!isVisible}
        >
          {t.auth.register}
        </button>
      </div>

      <form className="auth-form" onSubmit={handleSubmit}>
        <label>
          {t.auth.email}
          <input
            type="email"
            placeholder={t.auth.emailPlaceholder}
            value={form.email}
            onChange={(event) => updateField('email', event.target.value)}
            disabled={!isVisible || isSubmitting}
            autoComplete="email"
            required
          />
        </label>

        <label>
          {t.auth.password}
          <input
            type="password"
            placeholder="********"
            value={form.password}
            onChange={(event) => updateField('password', event.target.value)}
            disabled={!isVisible || isSubmitting}
            autoComplete={authMode === 'sign-in' ? 'current-password' : 'new-password'}
            minLength={authMode === 'sign-up' ? 6 : undefined}
            required
          />
        </label>

        {authMode === 'sign-up' && (
          <label>
            {t.auth.accessName}
            <input
              type="text"
              placeholder={t.auth.accessNamePlaceholder}
              value={form.accessName}
              onChange={(event) => updateField('accessName', event.target.value)}
              disabled={!isVisible || isSubmitting}
              autoComplete="organization"
              required
            />
          </label>
        )}

        {message && (
          <p className="auth-message" role="alert">
            {message}
          </p>
        )}

        <button className="auth-submit" type="submit" disabled={!isVisible || isSubmitting}>
          {isSubmitting
            ? t.auth.verifying
            : authMode === 'sign-in'
              ? t.auth.enter
              : t.auth.createAccess}
        </button>
      </form>
    </section>
  )
}
