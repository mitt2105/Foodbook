import { cleanEatery, getAdminSupabase, requireAdmin, parseBody, type RequestLike, type ResponseLike } from './_lib/admin.js'

export default async function handler(req: RequestLike & { method?: string }, res: ResponseLike) {
  try {
    const db = getAdminSupabase()
    if (req.method === 'GET') {
      const { data, error } = await db.from('eateries').select('*').eq('active', true).order('created_at', { ascending: false })
      if (error) return res.status(500).json({ message: 'Không tải được danh sách địa điểm.' })
      return res.status(200).json({ eateries: data || [] })
    }
    if (req.method === 'POST') {
      if (!requireAdmin(req, res)) return
      const body = cleanEatery(parseBody(req))
      if (typeof body.name !== 'string' || !body.name.trim() || typeof body.address !== 'string' || !body.address.trim() || typeof body.old_district !== 'string') {
        return res.status(400).json({ message: 'Vui lòng nhập tên địa điểm, địa chỉ và quận cũ.' })
      }
      const { data, error } = await db.from('eateries').insert(body).select().single()
      if (error) return res.status(400).json({ message: 'Không lưu được địa điểm. Vui lòng kiểm tra dữ liệu.' })
      return res.status(201).json({ eatery: data })
    }
    return res.status(405).json({ message: 'Method not allowed.' })
  } catch (error) {
    console.error('FOODBOOK eateries API error:', error)
    return res.status(500).json({ message: 'Máy chủ chưa được cấu hình đầy đủ.' })
  }
}
