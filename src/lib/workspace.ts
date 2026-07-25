import { ALL_LIFE_AREA_IDS } from '../constants/lifeAreas'
import type { LifeAreaId, UserWorkspacePrefs } from '../types/lifeArea'

const PREFS_KEY = 'me.workspace.prefs'

type StoredPrefs = Record<string, UserWorkspacePrefs>

function readAllPrefs(): StoredPrefs {
  const stored = window.localStorage.getItem(PREFS_KEY)

  if (!stored) {
    return {}
  }

  try {
    return JSON.parse(stored) as StoredPrefs
  } catch {
    window.localStorage.removeItem(PREFS_KEY)
    return {}
  }
}

function writeAllPrefs(prefs: StoredPrefs) {
  window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs))
}

function defaultPrefs(): UserWorkspacePrefs {
  return {
    enabledAreas: [...ALL_LIFE_AREA_IDS],
    activeArea: null,
  }
}

export function getUserWorkspacePrefs(userId: string): UserWorkspacePrefs {
  const prefs = readAllPrefs()[userId]

  if (!prefs) {
    return defaultPrefs()
  }

  return {
    enabledAreas: prefs.enabledAreas.length > 0 ? prefs.enabledAreas : [...ALL_LIFE_AREA_IDS],
    activeArea: prefs.activeArea,
  }
}

export function saveActiveArea(userId: string, areaId: LifeAreaId) {
  const allPrefs = readAllPrefs()
  const current = allPrefs[userId] ?? defaultPrefs()

  allPrefs[userId] = {
    ...current,
    activeArea: areaId,
  }

  writeAllPrefs(allPrefs)
}

export function clearUserWorkspacePrefs(userId: string) {
  const allPrefs = readAllPrefs()

  delete allPrefs[userId]
  writeAllPrefs(allPrefs)
}
