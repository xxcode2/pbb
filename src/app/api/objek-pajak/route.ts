import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const runtime = 'nodejs'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const search = searchParams.get('search') || ''
    const dusun = searchParams.get('dusun') || ''
    const rw = searchParams.get('rw') || ''
    const rt = searchParams.get('rt') || ''

    const where: any = {}
    if (search) {
      where.OR = [
        { nop: { contains: search } },
        { namaWajibPajak: { contains: search } },
      ]
    }
    if (dusun) where.dusun = dusun
    if (rw) where.rw = rw
    if (rt) where.rt = rt

    const data = await prisma.objekPajak.findMany({
      where,
      include: { tagihan: true },
      orderBy: { id: 'desc' },
    })
    return NextResponse.json(data)
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
