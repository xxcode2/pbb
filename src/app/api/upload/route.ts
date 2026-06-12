import { NextResponse } from 'next/server'
import { writeFile } from 'fs/promises'
import * as path from 'path'
import { getAuthUser } from '@/lib/auth'

export const runtime = 'nodejs'

export async function POST(req: Request) {
  try {
    const user = getAuthUser(req)
    if (!user || (user.role !== 'RT' && user.role !== 'KOLEKTOR' && user.role !== 'ADMIN')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const formData = await req.formData()
    const file = formData.get('file') as File | null
    if (!file) return NextResponse.json({ error: 'File tidak ditemukan' }, { status: 400 })
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    const ext = path.extname(file.name) || '.png'
    const filename = `bukti-${Date.now()}${ext}`
    const uploadPath = path.join(process.cwd(), 'public', 'uploads', filename)
    await writeFile(uploadPath, buffer)
    return NextResponse.json({ url: `/uploads/${filename}` })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
