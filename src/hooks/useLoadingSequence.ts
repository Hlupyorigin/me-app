import { useCallback, useEffect, useState } from 'react'
import { HOME_TITLE } from '../constants/branding'
import { useLocale } from '../i18n/useLocale'
import type { AuthUser } from '../lib/auth'

type UseLoadingSequenceOptions = {
  isActive: boolean
  user: AuthUser | null
  onComplete: () => void
}

function wait(duration: number) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, duration)
  })
}

async function typeText(
  text: string,
  setter: (value: string) => void,
  isCancelled: () => boolean,
  speed = 72,
) {
  for (let index = 1; index <= text.length; index += 1) {
    if (isCancelled()) {
      return
    }

    setter(text.slice(0, index))
    await wait(speed)
  }
}

async function deleteText(
  text: string,
  setter: (value: string) => void,
  isCancelled: () => boolean,
  speed = 92,
) {
  for (let index = text.length - 1; index >= 0; index -= 1) {
    if (isCancelled()) {
      return
    }

    setter(text.slice(0, index))
    await wait(speed)
  }
}

export function useLoadingSequence({ isActive, user, onComplete }: UseLoadingSequenceOptions) {
  const { t } = useLocale()
  const homeSubtitle = t.brand.subtitle
  const loadingSubtitle = t.brand.loadingSubtitle

  const [displayName, setDisplayName] = useState(HOME_TITLE)
  const [displaySubtitle, setDisplaySubtitle] = useState(homeSubtitle)
  const [showCursor, setShowCursor] = useState(false)
  const [showSubtitleCursor, setShowSubtitleCursor] = useState(false)
  const [loadProgress, setLoadProgress] = useState(0)

  const reset = useCallback(() => {
    setDisplayName(HOME_TITLE)
    setDisplaySubtitle(homeSubtitle)
    setShowCursor(false)
    setShowSubtitleCursor(false)
    setLoadProgress(0)
  }, [homeSubtitle])

  useEffect(() => {
    if (!isActive || !user) {
      return undefined
    }

    let cancelled = false
    const isCancelled = () => cancelled
    const loadingUser = user
    const startingSubtitle = homeSubtitle

    async function runLoadingSequence() {
      reset()

      await wait(760)
      if (isCancelled()) {
        return
      }

      setShowCursor(true)
      await wait(480)
      await deleteText(HOME_TITLE, setDisplayName, isCancelled)
      await wait(180)
      await typeText(loadingUser.accessName, setDisplayName, isCancelled)
      await wait(280)
      setShowCursor(false)

      await wait(240)
      setShowSubtitleCursor(true)
      await deleteText(startingSubtitle, setDisplaySubtitle, isCancelled, 18)
      await wait(120)
      await typeText(loadingSubtitle, setDisplaySubtitle, isCancelled, 36)
      await wait(260)
      setShowSubtitleCursor(false)

      for (let progress = 0; progress <= 100; progress += 4) {
        if (isCancelled()) {
          return
        }

        setLoadProgress(progress)
        await wait(progress < 72 ? 54 : 82)
      }

      await wait(420)
      if (!isCancelled()) {
        onComplete()
      }
    }

    void runLoadingSequence()

    return () => {
      cancelled = true
    }
  }, [isActive, user, onComplete, reset, homeSubtitle, loadingSubtitle])

  return {
    displayName,
    displaySubtitle,
    showCursor,
    showSubtitleCursor,
    loadProgress,
    reset,
  }
}
