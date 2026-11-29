import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { createHmac, timingSafeEqual } from 'node:crypto'

const COOKIE_NAME = 'foodbook_admin_session'
const SESSION_SECONDS = 8 * 60 * 60

type RequestLike = {
  headers: Record<string, string | string[] | undefined>
  cookies?: Record<string, string>
  body?: unknown
  query?: Record<string, string | string[] | undefined>
}

type ResponseLike = {
  status: (code: number) => ResponseLike
  json: (body: unknown) => void
  setHeader: (name: string, value: string | string[]) => void
}

function secret() {
  const value = process.env.FOODBOOK_SESSION_SECRET
  if (!value || value.length < 32) throw new Error('FOODBOOK_SESSION_SECRET must contain at least 32 characters.')
  return value
}

function sign(value: string) {
  return createHmac('sha256', secret()).update(value).digest('base64url')
}

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a)
  const right = Buffer.from(b)
  return left.length === right.length && timingSafeEqual(left, right)
}

function getCookie(req: RequestLike) {
  if (req.cookies?.[COOKIE_NAME]) return req.cookies[COOKIE_NAME]
  const header = req.headers.cookie
  const raw = Array.isArray(header) ? header[0] : header || ''
  const item = raw.split(';').map(part => part.trim()).find(part => part.startsWith(COOKIE_NAME + '='))
  return item ? decodeURIComponent(item.slice(COOKIE_NAME.length + 1)) : ''
}

export function setAdminCookie(res: ResponseLike, username: string) {
  const payload = Buffer.from(JSON.stringify({ username, exp: Math.floor(Date.now() / 1000) + SESSION_SECONDS })).toString('base64url')
  const token = payload + '.' + sign(payload)
  const secure = process.env.NODE_ENV === 'development' ? '' : '; Secure'
  res.setHeader('Set-Cookie', COOKIE_NAME + '=' + encodeURIComponent(token) + '; Path=/; HttpOnly; SameSite=Strict; Max-Age=' + SESSION_SECONDS + secure)
}

export function clearAdminCookie(res: ResponseLike) {
  const secure = process.env.NODE_ENV === 'development' ? '' : '; Secure'
  res.setHeader('Set-Cookie', COOKIE_NAME + '=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0' + secure)
}

export function isAdmin(req: RequestLike) {
  try {
    const token = getCookie(req)
    const [payload, signature] = token.split('.')
    if (!payload || !signature || !safeEqual(signature, sign(payload))) return false
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { username?: string; exp?: number }
    const username = process.env.FOODBOOK_ADMIN_USERNAME || 'admin'
    return data.username === username && typeof data.exp === 'number' && data.exp > Math.floor(Date.now() / 1000)
  } catch {
    return false
  }
}

export function sameOrigin(req: RequestLike) {
  const originHeader = req.headers.origin
  if (!originHeader) return true
  const origin = Array.isArray(originHeader) ? originHeader[0] : originHeader
  const hostHeader = req.headers.host
  const host = Array.isArray(hostHeader) ? hostHeader[0] : hostHeader
  try {
    return new URL(origin).host === host
  } catch {
    return false
  }
}

export function parseBody(req: RequestLike): Record<string, unknown> {
  if (req.body && typeof req.body === 'object') return req.body as Record<string, unknown>
  if (typeof req.body === 'string') {
    try { return JSON.parse(req.body) as Record<string, unknown> } catch { return {} }
  }
  return {}
}

export function getAdminSupabase(): SupabaseClient {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.')
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
}

const allowedFields = [
  'name', 'category', 'has_vegetarian_options', 'description', 'best_sellers',
  'price_min', 'price_max', 'address', 'ward', 'old_district', 'city',
  'maps_url', 'cover_image', 'gallery', 'note', 'featured', 'active'
] as const

export function cleanEatery(input: Record<string, unknown>) {
  const result: Record<string, unknown> = {}
  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(input, field)) result[field] = input[field]
  }
  return result
}

export function requireAdmin(req: RequestLike, res: ResponseLike) {
  if (!sameOrigin(req)) {
    res.status(403).json({ message: 'Yêu cầu không hợp lệ.' })
    return false
  }
  if (!isAdmin(req)) {
    res.status(401).json({ message: 'Phiên quản trị đã hết hạn. Vui lòng đăng nhập lại.' })
    return false
  }
  return true
}

export type { RequestLike, ResponseLike }
