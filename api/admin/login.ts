import { setAdminCookie, sameOrigin, parseBody, type RequestLike, type ResponseLike } from '../_lib/admin'

const attempts = new Map<string, { count: number; resetAt: number }>()

function compareSecret(a: string, b: string) {
  const { timingSafeEqual } = require('node:crypto') as typeof import('node:crypto')
  const left = Buffer.from(a)
  const right = Buffer.from(b)
  return left.length === right.length && timingSafeEqual(left, right)
}

export default async function handler(req: RequestLike & { method?: string; socket?: { remoteAddress?: string } }, res: ResponseLike) {
  if (req.method !== 'POST') return res.status(405).json({ message: 'Method not allowed.' })
  if (!sameOrigin(req)) return res.status(403).json({ message: 'Yêu cầu không hợp lệ.' })

  const usernameExpected = process.env.FOODBOOK_ADMIN_USERNAME || 'admin'
  const passwordExpected = process.env.FOODBOOK_ADMIN_PASSWORD
  if (!passwordExpected || passwordExpected.length < 12 || !process.env.FOODBOOK_SESSION_SECRET || process.env.FOODBOOK_SESSION_SECRET.length < 32) {
    return res.status(503).json({ message: 'Chưa cấu hình đầy đủ thông tin đăng nhập quản trị trên máy chủ.' })
  }

  const ipHeader = req.headers['x-forwarded-for']
  const ip = (Array.isArray(ipHeader) ? ipHeader[0] : ipHeader)?.split(',')[0]?.trim() || req.socket?.remoteAddress || 'unknown'
  const now = Date.now()
  const current = attempts.get(ip)
  if (current && current.resetAt > now && current.count >= 8) {
    return res.status(429).json({ message: 'Bạn thử đăng nhập quá nhiều lần. Vui lòng chờ 15 phút.' })
  }
  if (!current || current.resetAt <= now) attempts.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 })
  else attempts.set(ip, { ...current, count: current.count + 1 })

  const body = parseBody(req)
  const username = typeof body.username === 'string' ? body.username : ''
  const password = typeof body.password === 'string' ? body.password : ''
  if (!compareSecret(username, usernameExpected) || !compareSecret(password, passwordExpected)) {
    return res.status(401).json({ message: 'Tên tài khoản hoặc mật khẩu chưa đúng.' })
  }

  attempts.delete(ip)
  setAdminCookie(res, usernameExpected)
  return res.status(200).json({ authenticated: true })
}
