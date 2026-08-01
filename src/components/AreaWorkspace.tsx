import type { CSSProperties } from 'react'
import type { LifeArea } from '../types/lifeArea'
import { useLocale } from '../i18n/useLocale'
import type { UserProfileSettings } from '../lib/profile'
import { FinanceWorkspace } from './FinanceWorkspace'
import { LifeAreaIcon } from './LifeAreaIcon'
import { TasksWorkspace } from './TasksWorkspace'

type AreaWorkspaceProps = {
  area: LifeArea
  profileSettings: UserProfileSettings
  userId: string
  onOpenSettings: () => void
}

const FUNCTIONAL_AREA_IDS: LifeArea['id'][] = ['finances', 'tasks']

export function AreaWorkspace({
  area,
  profileSettings,
  userId,
  onOpenSettings,
}: AreaWorkspaceProps) {
  const { t } = useLocale()
  const hints = t.workspaceHints[area.id]
  const isFunctional = FUNCTIONAL_AREA_IDS.includes(area.id)

  return (
    <div className="area-workspace" role="tabpanel" data-area={area.id}>
      <div className="area-workspace__head">
        <div className="area-workspace__head-icon">
          <LifeAreaIcon areaId={area.id} />
        </div>
        <div className="area-workspace__head-copy">
          <p className="area-workspace__tagline">{area.tagline}</p>
          <h3>{area.label}</h3>
          <p className="area-workspace__description">{area.description}</p>
        </div>
        {!isFunctional && <span className="area-workspace__badge">{t.dashboard.inDevelopment}</span>}
      </div>

      {area.id === 'finances' && (
        <FinanceWorkspace
          profileSettings={profileSettings}
          userId={userId}
          onOpenSettings={onOpenSettings}
        />
      )}

      {area.id === 'tasks' && (
        <TasksWorkspace
          profileSettings={profileSettings}
          userId={userId}
          onOpenSettings={onOpenSettings}
        />
      )}

      {area.id !== 'finances' && area.id !== 'tasks' && (
      <div className="area-workspace__panels">
        <section className="workspace-panel workspace-panel--inputs">
          <div className="workspace-panel__header">
            <p className="workspace-panel__label">{t.dashboard.inputs}</p>
            <h4>{t.dashboard.whatGoesIn}</h4>
          </div>

          <div className="workspace-panel__mock">
            <div className="mock-field mock-field--wide" />
            <div className="mock-field mock-field--medium" />
            <div className="mock-field mock-field--short" />
          </div>

          <p className="workspace-panel__hint">{hints.input}</p>
        </section>

        <section className="workspace-panel workspace-panel--outputs">
          <div className="workspace-panel__header">
            <p className="workspace-panel__label">{t.dashboard.outputs}</p>
            <h4>{t.dashboard.whatComesOut}</h4>
          </div>

          <div className="workspace-panel__mock workspace-panel__mock--chart">
            <div className="mock-bar" style={{ '--h': '42%' } as CSSProperties} />
            <div className="mock-bar" style={{ '--h': '68%' } as CSSProperties} />
            <div className="mock-bar" style={{ '--h': '55%' } as CSSProperties} />
            <div className="mock-bar" style={{ '--h': '82%' } as CSSProperties} />
            <div className="mock-bar" style={{ '--h': '61%' } as CSSProperties} />
            <div className="mock-bar" style={{ '--h': '74%' } as CSSProperties} />
          </div>

          <p className="workspace-panel__hint">{hints.output}</p>
        </section>
      </div>
      )}
    </div>
  )
}
