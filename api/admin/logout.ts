import { clearAdminCookie, sameOrigin, type RequestLike, type ResponseLike } from '../_lib/admin.js'

export default function handler(req: RequestLike & { method?: string }, res: ResponseLike) {
  if (req.method !== 'POST') return res.status(405).json({ message: 'Method not allowed.' })
  if (!sameOrigin(req)) return res.status(403).json({ message: 'Yêu cầu không hợp lệ.' })
  clearAdminCookie(res)
  return res.status(200).json({ authenticated: false })
}
