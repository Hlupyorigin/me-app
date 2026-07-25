import type { CSSProperties } from 'react'
import type { LifeArea } from '../types/lifeArea'
import { useLocale } from '../i18n/useLocale'
import { LifeAreaIcon } from './LifeAreaIcon'

type LifeAreaCardProps = {
  area: LifeArea
  index: number
  onStart: () => void
}

export function LifeAreaCard({ area, index, onStart }: LifeAreaCardProps) {
  const { t } = useLocale()

  return (
    <button
      type="button"
      className="life-area-card"
      data-area={area.id}
      style={{ '--card-index': index } as CSSProperties}
      onClick={onStart}
    >
      <span className="life-area-card__glow" aria-hidden="true" />
      <span className="life-area-card__index" aria-hidden="true">
        {String(index + 1).padStart(2, '0')}
      </span>

      <span className="life-area-card__icon">
        <LifeAreaIcon areaId={area.id} />
      </span>

      <span className="life-area-card__tagline">{area.tagline}</span>
      <span className="life-area-card__label">{area.label}</span>
      <span className="life-area-card__description">{area.description}</span>

      <span className="life-area-card__action">
        <span>{t.dashboard.openWorkspace}</span>
        <span className="life-area-card__arrow" aria-hidden="true">
          →
        </span>
      </span>
    </button>
  )
}
