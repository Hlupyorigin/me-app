import { createHmac, timingSafeEqual } from 'node:crypto'

const ADMIN_COOKIE = 'me_admin'
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000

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

function sign(payload: string, secret: string) {
  return createHmac('sha256', secret).update(payload).digest('hex')
}

function buildToken(expiresAt: number, secret: string) {
  return `${expiresAt}.${sign(String(expiresAt), secret)}`
}

function verifyToken(token: string, secret: string) {
  const [expiresAtRaw, signature] = token.split('.')
  const expiresAt = Number(expiresAtRaw)

  if (!expiresAtRaw || !signature || !Number.isFinite(expiresAt) || expiresAt < Date.now()) {
    return false
  }

  return safeEqual(signature, sign(expiresAtRaw, secret))
}

export function isAdminUnlocked(cookieHeader: string | undefined) {
  if (!isMaintenanceEnabled()) {
    return true
  }

  const secret = getAdminPassword()
  const token = parseCookies(cookieHeader)[ADMIN_COOKIE]

  return Boolean(secret && token && verifyToken(token, secret))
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

  return buildToken(Date.now() + SESSION_TTL_MS, expectedPassword)
}

export function getAdminCookie(token: string) {
  const secure = process.env.VERCEL ? '; Secure' : ''
  return `${ADMIN_COOKIE}=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000${secure}`
}
