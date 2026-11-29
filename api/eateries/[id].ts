import { cleanEatery, getAdminSupabase, requireAdmin, type RequestLike, type ResponseLike } from '../_lib/admin.js'

export default async function handler(req: RequestLike & { method?: string }, res: ResponseLike) {
  if (!requireAdmin(req, res)) return
  const rawId = req.query?.id
  const id = Array.isArray(rawId) ? rawId[0] : rawId
  if (!id) return res.status(400).json({ message: 'Thiếu mã địa điểm.' })

  try {
    const db = getAdminSupabase()
    if (req.method === 'PATCH') {
      const body = cleanEatery(req.body && typeof req.body === 'object' ? req.body as Record<string, unknown> : {})
      const { data, error } = await db.from('eateries').update(body).eq('id', id).select().single()
      if (error) return res.status(400).json({ message: 'Không cập nhật được địa điểm.' })
      return res.status(200).json({ eatery: data })
    }
    if (req.method === 'DELETE') {
      const { error } = await db.from('eateries').delete().eq('id', id)
      if (error) return res.status(400).json({ message: 'Không xóa được địa điểm.' })
      return res.status(200).json({ deleted: true })
    }
    return res.status(405).json({ message: 'Method not allowed.' })
  } catch (error) {
    console.error('FOODBOOK eatery item API error:', error)
    return res.status(500).json({ message: 'Máy chủ chưa được cấu hình đầy đủ.' })
  }
}
