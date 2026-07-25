import { useApiAuth } from './config'
import { getApiAuthHeader } from './authApi'

const PROFILE_KEY = 'me.profile.settings'

export type UserProfileSettings = {
  displayName: string
  geminiApiKey: string
}

type StoredProfiles = Record<string, UserProfileSettings>

function readProfiles(): StoredProfiles {
  const stored = window.localStorage.getItem(PROFILE_KEY)

  if (!stored) {
    return {}
  }

  try {
    return JSON.parse(stored) as StoredProfiles
  } catch {
    window.localStorage.removeItem(PROFILE_KEY)
    return {}
  }
}

function writeProfiles(profiles: StoredProfiles) {
  window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profiles))
}

export function getUserProfileSettings(userId: string, fallbackName: string): UserProfileSettings {
  const profile = readProfiles()[userId]

  return {
    displayName: profile?.displayName?.trim() || fallbackName,
    geminiApiKey: profile?.geminiApiKey?.trim() || '',
  }
}

export function saveUserProfileSettings(userId: string, settings: UserProfileSettings) {
  const profiles = readProfiles()

  profiles[userId] = {
    displayName: settings.displayName.trim(),
    geminiApiKey: settings.geminiApiKey.trim(),
  }

  writeProfiles(profiles)
}

export async function loadUserProfileSettings(userId: string, fallbackName: string) {
  if (!useApiAuth) {
    return getUserProfileSettings(userId, fallbackName)
  }

  const response = await fetch('/api/profile', {
    headers: getApiAuthHeader(),
  })

  if (!response.ok) {
    return getUserProfileSettings(userId, fallbackName)
  }

  return await response.json() as UserProfileSettings
}

export async function persistUserProfileSettings(userId: string, settings: UserProfileSettings) {
  saveUserProfileSettings(userId, settings)

  if (!useApiAuth) {
    return settings
  }

  const response = await fetch('/api/profile', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...(getApiAuthHeader() ?? {}),
    },
    body: JSON.stringify(settings),
  })

  if (!response.ok) {
    return settings
  }

  return await response.json() as UserProfileSettings
}
