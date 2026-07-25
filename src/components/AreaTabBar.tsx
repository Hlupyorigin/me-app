import type { LifeArea, LifeAreaId } from '../types/lifeArea'
import { useLocale } from '../i18n/useLocale'
import { LifeAreaIcon } from './LifeAreaIcon'

type AreaTabBarProps = {
  areas: LifeArea[]
  activeAreaId: LifeAreaId
  onChangeArea: (areaId: LifeAreaId) => void
  onBackToPicker: () => void
}

export function AreaTabBar({
  areas,
  activeAreaId,
  onChangeArea,
  onBackToPicker,
}: AreaTabBarProps) {
  const { t } = useLocale()

  return (
    <nav className="area-tab-bar" aria-label={t.dashboard.tabBarLabel}>
      <button
        className="area-tab-bar__back"
        type="button"
        onClick={onBackToPicker}
        aria-label={t.dashboard.backToAreas}
      >
        <span className="area-tab-bar__back-icon" aria-hidden="true">
          ←
        </span>
        <span>{t.dashboard.allAreas}</span>
      </button>

      <div className="area-tab-bar__divider" aria-hidden="true" />

      <div className="area-tab-bar__tabs" role="tablist">
        {areas.map((area) => {
          const isActive = area.id === activeAreaId

          return (
            <button
              key={area.id}
              type="button"
              role="tab"
              className={`area-tab ${isActive ? 'active' : ''}`}
              data-area={area.id}
              aria-selected={isActive}
              onClick={() => onChangeArea(area.id)}
            >
              <LifeAreaIcon areaId={area.id} />
              <span>{area.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
