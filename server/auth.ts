import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import {
  deleteSession,
  findSession,
  findUserByEmail,
  findUserById,
  insertSession,
  insertUser,
} from './db.js'
import type { AuthErrorCode, AuthUser, StoredUser } from './types.js'

function normalizeEmail(email: string) {
  return email.trim().toLowerCase()
}

function generateId() {
  return randomBytes(16).toString('hex')
}

function generateToken() {
  return randomBytes(32).toString('hex')
}

function hashPassword(password: string, salt: string) {
  return scryptSync(password, salt, 64).toString('hex')
}

function toAuthUser(user: StoredUser): AuthUser {
  return {
    id: user.id,
    email: user.email,
    accessName: user.accessName,
    createdAt: user.createdAt,
  }
}

export async function registerUser(email: string, password: string, accessName: string) {
  const normalizedEmail = normalizeEmail(email)
  const cleanAccessName = accessName.trim()

  if (!normalizedEmail || !password || !cleanAccessName) {
    return { error: 'fill_all_fields' as AuthErrorCode }
  }

  if (password.length < 6) {
    return { error: 'password_too_short' as AuthErrorCode }
  }

  const existingUser = await findUserByEmail(normalizedEmail)

  if (existingUser) {
    return { error: 'email_exists' as AuthErrorCode }
  }

  const passwordSalt = generateId()
  const passwordHash = hashPassword(password, passwordSalt)
  const user: StoredUser = {
    id: generateId(),
    email: normalizedEmail,
    accessName: cleanAccessName,
    createdAt: new Date().toISOString(),
    passwordHash,
    passwordSalt,
  }

  const token = generateToken()
  await insertUser(user)
  await insertSession({
    token,
    userId: user.id,
    createdAt: new Date().toISOString(),
  })

  return {
    user: toAuthUser(user),
    token,
  }
}

export async function signInUser(email: string, password: string) {
  const normalizedEmail = normalizeEmail(email)

  if (!normalizedEmail || !password) {
    return { error: 'enter_credentials' as AuthErrorCode }
  }

  const user = await findUserByEmail(normalizedEmail)

  if (!user) {
    return { error: 'no_account' as AuthErrorCode }
  }

  const passwordHash = hashPassword(password, user.passwordSalt)
  const expected = Buffer.from(passwordHash, 'hex')
  const actual = Buffer.from(user.passwordHash, 'hex')

  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) {
    return { error: 'wrong_password' as AuthErrorCode }
  }

  const token = generateToken()
  await insertSession({
    token,
    userId: user.id,
    createdAt: new Date().toISOString(),
  })

  return {
    user: toAuthUser(user),
    token,
  }
}

export async function getSessionUser(token: string | undefined | null) {
  if (!token) {
    return null
  }

  const session = await findSession(token)

  if (!session) {
    return null
  }

  const user = await findUserById(session.userId)

  if (!user) {
    return null
  }

  return toAuthUser(user)
}

export async function clearSession(token: string | undefined | null) {
  if (!token) {
    return
  }

  await deleteSession(token)
}
