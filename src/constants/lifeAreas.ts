import type { LifeAreaId } from '../types/lifeArea'

export const ALL_LIFE_AREA_IDS: LifeAreaId[] = [
  'finances',
  'tasks',
  'projects',
  'goals',
  'fitness',
]

export function getLifeAreaId(id: LifeAreaId): LifeAreaId {
  return id
}
