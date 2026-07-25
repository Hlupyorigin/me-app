import type { AuthErrorCode } from '../i18n/types'
import { apiBaseUrl } from './config'
import { AuthError } from './authLocal'
import type { AuthUser } from './authLocal'

const TOKEN_KEY = 'me.auth.token'

function saveToken(token: string) {
  window.localStorage.setItem(TOKEN_KEY, token)
}

function readToken() {
  return window.localStorage.getItem(TOKEN_KEY)
}

function clearToken() {
  window.localStorage.removeItem(TOKEN_KEY)
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response

  try {
    response = await fetch(`${apiBaseUrl}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
    })
  } catch {
    throw new AuthError('network_error')
  }

  const payload: unknown = await response.json().catch(() => null)

  if (!response.ok) {
    const errorCode = (payload as { error?: AuthErrorCode } | null)?.error

    if (errorCode) {
      throw new AuthError(errorCode)
    }

    throw new AuthError('network_error')
  }

  return payload as T
}

export async function registerApiUser(email: string, password: string, accessName: string) {
  const result = await request<{ user: AuthUser; token: string }>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, password, accessName }),
  })

  saveToken(result.token)
  return result.user
}

export async function signInApiUser(email: string, password: string) {
  const result = await request<{ user: AuthUser; token: string }>('/auth/sign-in', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })

  saveToken(result.token)
  return result.user
}

export async function getApiSession(): Promise<AuthUser | null> {
  const token = readToken()

  if (!token) {
    return null
  }

  try {
    const result = await request<{ user: AuthUser | null }>('/auth/session', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    if (!result.user) {
      clearToken()
      return null
    }

    return result.user
  } catch {
    clearToken()
    return null
  }
}

export async function clearApiSession() {
  const token = readToken()

  if (!token) {
    return
  }

  try {
    await request('/auth/sign-out', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
  } finally {
    clearToken()
  }
}

export function getApiAuthHeader() {
  const token = readToken()

  return token ? { Authorization: `Bearer ${token}` } : undefined
}
