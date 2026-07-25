import { useCallback, useEffect, useState } from 'react'
import './App.css'
import { AuthPanel } from './components/AuthPanel'
import { HeroLockup } from './components/HeroLockup'
import { Dashboard } from './components/Dashboard'
import { LanguageSwitcher } from './components/LanguageSwitcher'
import { useLoadingSequence } from './hooks/useLoadingSequence'
import { clearSession, getCurrentSession, type AuthUser } from './lib/auth'
import type { AppStage } from './types/app'

function App() {
  const [stage, setStage] = useState<AppStage>('home')
  const [activeUser, setActiveUser] = useState<AuthUser | null>(null)

  const isAuthStage = stage === 'auth'
  const isHomeStage = stage === 'home'
  const isLoadingStage = stage === 'loading'

  const handleLoadingComplete = useCallback(() => {
    setStage('granted')
  }, [])

  const {
    displayName,
    displaySubtitle,
    showCursor,
    showSubtitleCursor,
    loadProgress,
    reset: resetLoadingSequence,
  } = useLoadingSequence({
    isActive: isLoadingStage,
    user: activeUser,
    onComplete: handleLoadingComplete,
  })

  useEffect(() => {
    let cancelled = false

    getCurrentSession().then((sessionUser) => {
      if (!cancelled && sessionUser) {
        setActiveUser(sessionUser)
        setStage('granted')
      }
    })

    return () => {
      cancelled = true
    }
  }, [])

  function handleAuthenticated(user: AuthUser) {
    setActiveUser(user)
    setStage('loading')
  }

  function goBackToHome() {
    setStage('home')
    resetLoadingSequence()
  }

  async function handleLogout() {
    await clearSession()
    setStage('home')
    setActiveUser(null)
    resetLoadingSequence()
  }

  return (
    <div className="app">
      {stage !== 'granted' && <LanguageSwitcher variant="floating" />}

      <main className={`landing ${stage}`}>
        <HeroLockup
          displayName={displayName}
          displaySubtitle={displaySubtitle}
          showCursor={showCursor}
          showSubtitleCursor={showSubtitleCursor}
          loadProgress={loadProgress}
          isHomeStage={isHomeStage}
          isLoadingStage={isLoadingStage}
          onInitialize={() => setStage('auth')}
        />

        <AuthPanel
          isVisible={isAuthStage}
          onClose={goBackToHome}
          onAuthenticated={handleAuthenticated}
        />

        {stage === 'granted' && activeUser && (
          <Dashboard user={activeUser} onLogout={handleLogout} />
        )}
      </main>
    </div>
  )
}

export default App
