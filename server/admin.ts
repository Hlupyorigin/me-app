import { randomBytes, timingSafeEqual } from 'node:crypto'

const ADMIN_COOKIE = 'me_admin'
const adminSessions = new Set<string>()

function isMaintenanceEnabled() {
  return process.env.MAINTENANCE_MODE === 'true'
}

function getAdminPassword() {
  return process.env.ADMIN_PASSWORD?.trim()
}

function parseCookies(cookieHeader: string | undefined) {
  return Object.fromEntries(
    (cookieHeader ?? '')
      .split(';')
      .map((cookie) => cookie.trim().split('='))
      .filter(([key, value]) => key && value)
      .map(([key, value]) => [key, decodeURIComponent(value)]),
  )
}

function safeEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left)
  const rightBuffer = Buffer.from(right)

  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer)
}

export function isAdminUnlocked(cookieHeader: string | undefined) {
  if (!isMaintenanceEnabled()) {
    return true
  }

  const token = parseCookies(cookieHeader)[ADMIN_COOKIE]
  return Boolean(token && adminSessions.has(token))
}

export function getAdminStatus(cookieHeader: string | undefined) {
  return {
    isMaintenance: isMaintenanceEnabled(),
    isUnlocked: isAdminUnlocked(cookieHeader),
  }
}

export function unlockAdmin(password: string) {
  const expectedPassword = getAdminPassword()

  if (!expectedPassword || !safeEqual(password, expectedPassword)) {
    return null
  }

  const token = randomBytes(32).toString('hex')
  adminSessions.add(token)
  return token
}

export function getAdminCookie(token: string) {
  return `${ADMIN_COOKIE}=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000`
}
