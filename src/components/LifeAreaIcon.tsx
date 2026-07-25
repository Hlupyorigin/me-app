import type { LifeAreaId } from '../types/lifeArea'

type LifeAreaIconProps = {
  areaId: LifeAreaId
}

export function LifeAreaIcon({ areaId }: LifeAreaIconProps) {
  switch (areaId) {
    case 'finances':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 18V6l8-3 8 3v12l-8 3-8-3Z" />
          <path d="M12 3v18M4 6l8 3 8-3" />
        </svg>
      )
    case 'tasks':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M9 12l2 2 6-6" />
          <rect x="4" y="4" width="16" height="16" rx="3" />
        </svg>
      )
    case 'projects':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 7h16v12H4z" />
          <path d="M8 7V5h8v2M8 11h8M8 15h5" />
        </svg>
      )
    case 'goals':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="8" />
          <circle cx="12" cy="12" r="3" />
          <path d="M12 4V2M12 22v-2M4 12H2M22 12h-2" />
        </svg>
      )
    case 'fitness':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 12h4l2-4 4 8 2-4h4" />
        </svg>
      )
  }
}
