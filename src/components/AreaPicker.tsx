import type { LifeArea } from '../types/lifeArea'
import { useLocale } from '../i18n/useLocale'
import { LifeAreaCard } from './LifeAreaCard'

type AreaPickerProps = {
  userName: string
  areas: LifeArea[]
  onStartArea: (areaId: LifeArea['id']) => void
}

function getTimeGreeting(t: ReturnType<typeof useLocale>['t']) {
  const hour = new Date().getHours()

  if (hour < 12) return t.dashboard.greetingMorning
  if (hour < 18) return t.dashboard.greetingAfternoon
  return t.dashboard.greetingEvening
}

export function AreaPicker({ userName, areas, onStartArea }: AreaPickerProps) {
  const { t } = useLocale()
  const greeting = getTimeGreeting(t)

  return (
    <div className="area-picker">
      <div className="area-picker__welcome">
        <h2>
          {greeting}, <span className="area-picker__name">{userName}</span>
        </h2>
        <p className="area-picker__prompt">{t.dashboard.areaPrompt}</p>
      </div>

      <div className="area-picker__status">
        <span className="area-picker__status-label">{t.dashboard.lifeAreas}</span>
        <span className="area-picker__status-count">
          {areas.length} {t.dashboard.areasAvailable}
        </span>
      </div>

      <div className="dashboard__grid">
        {areas.map((area, index) => (
          <LifeAreaCard
            key={area.id}
            area={area}
            index={index}
            onStart={() => onStartArea(area.id)}
          />
        ))}
      </div>
    </div>
  )
}
