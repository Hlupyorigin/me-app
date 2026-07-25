import { useEffect, useState } from 'react'
import { getUserWorkspacePrefs, saveActiveArea } from '../lib/workspace'
import {
  getUserProfileSettings,
  loadUserProfileSettings,
  persistUserProfileSettings,
  type UserProfileSettings,
} from '../lib/profile'
import { useTranslatedLifeAreas } from '../hooks/useTranslatedLifeAreas'
import { useLocale } from '../i18n/useLocale'
import type { AuthUser } from '../lib/auth'
import type { LifeAreaId } from '../types/lifeArea'
import { AreaPicker } from './AreaPicker'
import { AreaTabBar } from './AreaTabBar'
import { AreaWorkspace } from './AreaWorkspace'
import { DashboardHeader } from './DashboardHeader'
import { ProfileSettings } from './ProfileSettings'
import './Dashboard.css'

type DashboardView = 'picker' | 'workspace'

type DashboardProps = {
  user: AuthUser
  onLogout: () => void
}

export function Dashboard({ user, onLogout }: DashboardProps) {
  const { t } = useLocale()
  const prefs = getUserWorkspacePrefs(user.id)
  const visibleAreas = useTranslatedLifeAreas(prefs.enabledAreas)
  const [profileSettings, setProfileSettings] = useState(() =>
    getUserProfileSettings(user.id, user.accessName),
  )
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [view, setView] = useState<DashboardView>('picker')
  const [activeAreaId, setActiveAreaId] = useState<LifeAreaId | null>(null)
  const activeArea = activeAreaId
    ? { id: activeAreaId, ...t.lifeAreas[activeAreaId] }
    : null

  function handleStartArea(areaId: LifeAreaId) {
    setActiveAreaId(areaId)
    saveActiveArea(user.id, areaId)
    setView('workspace')
  }

  function handleChangeArea(areaId: LifeAreaId) {
    setActiveAreaId(areaId)
    saveActiveArea(user.id, areaId)
  }

  function handleBackToPicker() {
    setView('picker')
  }

  useEffect(() => {
    let cancelled = false

    loadUserProfileSettings(user.id, user.accessName).then((settings) => {
      if (!cancelled) {
        setProfileSettings(settings)
      }
    })

    return () => {
      cancelled = true
    }
  }, [user.accessName, user.id])

  async function handleSaveProfileSettings(nextSettings: UserProfileSettings) {
    const savedSettings = await persistUserProfileSettings(user.id, nextSettings)

    setProfileSettings(savedSettings)
    setIsSettingsOpen(false)
  }

  return (
    <section
      className={`dashboard dashboard--${view}`}
      aria-label={t.dashboard.ariaLabel}
    >
      <div className="dashboard__ambient" aria-hidden="true">
        <span className="dashboard__ambient-sweep" />
        <span className="dashboard__ambient-orb dashboard__ambient-orb--left" />
        <span className="dashboard__ambient-orb dashboard__ambient-orb--right" />
      </div>

      <div className="dashboard__shell">
        <DashboardHeader
          displayName={profileSettings.displayName}
          user={user}
          onLogout={onLogout}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />

        <div className="dashboard__body">
          {view === 'picker' && (
            <AreaPicker
              userName={profileSettings.displayName}
              areas={visibleAreas}
              onStartArea={handleStartArea}
            />
          )}

          {view === 'workspace' && activeArea && (
            <div className="dashboard__workspace" key={activeArea.id}>
              <AreaTabBar
                areas={visibleAreas}
                activeAreaId={activeArea.id}
                onChangeArea={handleChangeArea}
                onBackToPicker={handleBackToPicker}
              />

              <AreaWorkspace
                area={activeArea}
                profileSettings={profileSettings}
                userId={user.id}
                onOpenSettings={() => setIsSettingsOpen(true)}
              />
            </div>
          )}
        </div>
      </div>

      <ProfileSettings
        initialSettings={profileSettings}
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onSave={handleSaveProfileSettings}
      />
    </section>
  )
}
