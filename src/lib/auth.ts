import { useApiAuth } from './config'
import {
  AuthError,
  clearLocalSession,
  getLocalSession,
  registerLocalUser,
  signInLocalUser,
  type AuthUser,
} from './authLocal'
import {
  clearApiSession,
  getApiSession,
  registerApiUser,
  signInApiUser,
} from './authApi'

export { AuthError, type AuthUser }

export async function getCurrentSession(): Promise<AuthUser | null> {
  if (useApiAuth) {
    return getApiSession()
  }

  return getLocalSession()
}

export async function registerUser(email: string, password: string, accessName: string) {
  if (useApiAuth) {
    return registerApiUser(email, password, accessName)
  }

  return registerLocalUser(email, password, accessName)
}

export async function signInUser(email: string, password: string) {
  if (useApiAuth) {
    return signInApiUser(email, password)
  }

  return signInLocalUser(email, password)
}

export async function clearSession() {
  if (useApiAuth) {
    await clearApiSession()
    return
  }

  clearLocalSession()
}
