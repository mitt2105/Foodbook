import { randomUUID } from 'node:crypto'
import { getAdminSupabase, requireAdmin, parseBody, type RequestLike, type ResponseLike } from './_lib/admin.js'

const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp'])

export default async function handler(req: RequestLike & { method?: string }, res: ResponseLike) {
  if (req.method !== 'POST') return res.status(405).json({ message: 'Method not allowed.' })
  if (!requireAdmin(req, res)) return
  const body = parseBody(req)
  const contentType = typeof body.contentType === 'string' ? body.contentType : ''
  const fileName = typeof body.fileName === 'string' ? body.fileName : ''
  const size = typeof body.size === 'number' ? body.size : 0
  if (!allowedTypes.has(contentType) || size <= 0 || size > 8 * 1024 * 1024) {
    return res.status(400).json({ message: 'Ảnh phải là JPG, PNG hoặc WEBP và không quá 8 MB.' })
  }
  const extension = contentType === 'image/jpeg' ? 'jpg' : contentType.split('/')[1]
  if (!fileName.trim()) return res.status(400).json({ message: 'Tên ảnh không hợp lệ.' })

  try {
    const db = getAdminSupabase()
    const path = randomUUID() + '.' + extension
    const { data, error } = await db.storage.from('foodbook-images').createSignedUploadUrl(path, { upsert: false })
    if (error || !data?.token) return res.status(500).json({ message: 'Không tạo được liên kết tải ảnh.' })
    const publicUrl = db.storage.from('foodbook-images').getPublicUrl(path).data.publicUrl
    return res.status(200).json({ path, token: data.token, publicUrl })
  } catch (error) {
    console.error('FOODBOOK upload URL error:', error)
    return res.status(500).json({ message: 'Máy chủ chưa được cấu hình đầy đủ.' })
  }
}
