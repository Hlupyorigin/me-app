import { useMemo } from 'react'
import { ALL_LIFE_AREA_IDS } from '../constants/lifeAreas'
import { useLocale } from '../i18n/useLocale'
import type { LifeArea, LifeAreaId } from '../types/lifeArea'

export function useTranslatedLifeArea(id: LifeAreaId): LifeArea {
  const { t } = useLocale()

  return {
    id,
    ...t.lifeAreas[id],
  }
}

export function useTranslatedLifeAreas(enabledIds: LifeAreaId[]): LifeArea[] {
  const { t } = useLocale()

  return useMemo(
    () =>
      ALL_LIFE_AREA_IDS.filter((id) => enabledIds.includes(id)).map((id) => ({
        id,
        ...t.lifeAreas[id],
      })),
    [enabledIds, t],
  )
}
