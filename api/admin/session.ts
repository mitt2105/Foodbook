import { isAdmin, type RequestLike, type ResponseLike } from '../_lib/admin.js'

export default function handler(req: RequestLike & { method?: string }, res: ResponseLike) {
  if (req.method !== 'GET') return res.status(405).json({ message: 'Method not allowed.' })
  return res.status(200).json({ authenticated: isAdmin(req) })
}
