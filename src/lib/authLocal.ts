import type { AuthErrorCode } from '../i18n/types'

export type AuthUser = {
  id: string
  email: string
  accessName: string
  createdAt: string
}

const STORAGE_KEY = 'me.auth.users'
const SESSION_KEY = 'me.auth.session'

const encoder = new TextEncoder()

type StoredUser = AuthUser & {
  passwordHash: string
  passwordSalt: string
}

function readUsers() {
  const stored = window.localStorage.getItem(STORAGE_KEY)

  if (!stored) {
    return []
  }

  try {
    return JSON.parse(stored) as StoredUser[]
  } catch {
    window.localStorage.removeItem(STORAGE_KEY)
    return []
  }
}

function writeUsers(users: StoredUser[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(users))
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase()
}

function generateId() {
  if ('randomUUID' in crypto) {
    return crypto.randomUUID()
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

function generateSalt() {
  const bytes = new Uint8Array(16)
  crypto.getRandomValues(bytes)

  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function toHex(buffer: ArrayBuffer) {
  return Array.from(new Uint8Array(buffer), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

async function hashPassword(password: string, salt: string) {
  if (crypto.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', encoder.encode(`${salt}:${password}`))
    return toHex(digest)
  }

  let hash = 0

  for (const char of `${salt}:${password}`) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  }

  return `${salt.slice(0, 8)}-${hash.toString(16)}`
}

function saveSession(userId: string) {
  window.localStorage.setItem(SESSION_KEY, userId)
}

export function clearLocalSession() {
  window.localStorage.removeItem(SESSION_KEY)
}

export function getLocalSession(): AuthUser | null {
  const sessionId = window.localStorage.getItem(SESSION_KEY)

  if (!sessionId) {
    return null
  }

  const users = readUsers()
  const user = users.find((storedUser) => storedUser.id === sessionId)

  if (!user) {
    clearLocalSession()
    return null
  }

  return toAuthUser(user)
}

function toAuthUser(user: StoredUser): AuthUser {
  return {
    id: user.id,
    email: user.email,
    accessName: user.accessName,
    createdAt: user.createdAt,
  }
}

export async function registerLocalUser(email: string, password: string, accessName: string) {
  const normalizedEmail = normalizeEmail(email)
  const cleanAccessName = accessName.trim()

  if (!normalizedEmail || !password || !cleanAccessName) {
    throw new AuthError('fill_all_fields')
  }

  if (password.length < 6) {
    throw new AuthError('password_too_short')
  }

  const users = readUsers()
  const emailExists = users.some((user) => user.email === normalizedEmail)

  if (emailExists) {
    throw new AuthError('email_exists')
  }

  const passwordSalt = generateSalt()
  const passwordHash = await hashPassword(password, passwordSalt)
  const user: StoredUser = {
    id: generateId(),
    email: normalizedEmail,
    accessName: cleanAccessName,
    createdAt: new Date().toISOString(),
    passwordHash,
    passwordSalt,
  }

  writeUsers([...users, user])

  const authUser = toAuthUser(user)
  saveSession(authUser.id)

  return authUser
}

export async function signInLocalUser(email: string, password: string) {
  const normalizedEmail = normalizeEmail(email)

  if (!normalizedEmail || !password) {
    throw new AuthError('enter_credentials')
  }

  const users = readUsers()
  const user = users.find((storedUser) => storedUser.email === normalizedEmail)

  if (!user) {
    throw new AuthError('no_account')
  }

  const passwordHash = await hashPassword(password, user.passwordSalt)

  if (passwordHash !== user.passwordHash) {
    throw new AuthError('wrong_password')
  }

  const authUser = toAuthUser(user)
  saveSession(authUser.id)

  return authUser
}

export class AuthError extends Error {
  readonly code: AuthErrorCode

  constructor(code: AuthErrorCode) {
    super(code)
    this.name = 'AuthError'
    this.code = code
  }
}
