export type LifeAreaId = 'finances' | 'tasks' | 'projects' | 'goals' | 'fitness'

export type LifeArea = {
  id: LifeAreaId
  label: string
  description: string
  tagline: string
}

export type UserWorkspacePrefs = {
  enabledAreas: LifeAreaId[]
  activeArea: LifeAreaId | null
}
