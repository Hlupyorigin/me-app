import { useLocale } from '../i18n/useLocale'

type HeroLockupProps = {
  displayName: string
  displaySubtitle: string
  showCursor: boolean
  showSubtitleCursor: boolean
  loadProgress: number
  isHomeStage: boolean
  isLoadingStage: boolean
  onInitialize: () => void
}

export function HeroLockup({
  displayName,
  displaySubtitle,
  showCursor,
  showSubtitleCursor,
  loadProgress,
  isHomeStage,
  isLoadingStage,
  onInitialize,
}: HeroLockupProps) {
  const { t } = useLocale()

  return (
    <section className="hero-lockup">
      <h1>
        {displayName}
        <span className={showCursor ? 'typing-cursor visible' : 'typing-cursor'} />
        <span>.</span>
      </h1>

      <p className="subtitle">
        {displaySubtitle}
        <span className={showSubtitleCursor ? 'subtitle-cursor visible' : 'subtitle-cursor'} />
      </p>

      <button
        className="initialize"
        type="button"
        onClick={onInitialize}
        aria-hidden={!isHomeStage}
        tabIndex={isHomeStage ? 0 : -1}
      >
        {t.home.initialize}
      </button>

      <div className="session-loader" aria-hidden={!isLoadingStage}>
        <div className="loader-track">
          <span style={{ width: `${loadProgress}%` }} />
        </div>
        <p>{loadProgress}%</p>
      </div>
    </section>
  )
}
