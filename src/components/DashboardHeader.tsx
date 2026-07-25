import type { AuthUser } from '../lib/auth'
import { getDateLocale } from '../i18n/translations'
import { useLocale } from '../i18n/useLocale'
import { LanguageSwitcher } from './LanguageSwitcher'

type DashboardHeaderProps = {
  displayName: string
  user: AuthUser
  onLogout: () => void
  onOpenSettings: () => void
}

function formatSessionDate(locale: ReturnType<typeof useLocale>['locale']) {
  return new Intl.DateTimeFormat(getDateLocale(locale), {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(new Date())
}

export function DashboardHeader({
  displayName,
  user,
  onLogout,
  onOpenSettings,
}: DashboardHeaderProps) {
  const { locale, t } = useLocale()

  return (
    <header className="dashboard__header">
      <div className="dashboard__brand">
        <span className="dashboard__brand-mark" aria-label="Me">
          Me<span className="dashboard__brand-dot">.</span>
        </span>
        <div className="dashboard__brand-meta">
          <span className="dashboard__brand-user">{displayName || user.accessName}</span>
          <span className="dashboard__session">
            <span className="dashboard__session-pulse" aria-hidden="true" />
            {t.dashboard.sessionActive}
          </span>
        </div>
      </div>

      <div className="dashboard__header-actions">
        <LanguageSwitcher variant="inline" />
        <time className="dashboard__date" dateTime={new Date().toISOString()}>
          {formatSessionDate(locale)}
        </time>
        <button className="dashboard__settings" type="button" onClick={onOpenSettings}>
          {t.profile.settings}
        </button>
        <button className="dashboard__logout" type="button" onClick={onLogout}>
          {t.dashboard.logOut}
        </button>
      </div>
    </header>
  )
}
