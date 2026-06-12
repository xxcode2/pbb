import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export const runtime = "nodejs"

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const status = searchParams.get("status") || undefined
    const tahun = searchParams.get("tahun") ? parseInt(searchParams.get("tahun")!) : undefined
    const search = searchParams.get("search") || undefined
    const dusun = searchParams.get("dusun") || undefined
    const rw = searchParams.get("rw") || undefined
    const rt = searchParams.get("rt") || undefined

    const where: any = {}
    if (status) where.status = status
    if (tahun) where.tahun = tahun

    const objekWhere: any = {}
    if (dusun) objekWhere.dusun = dusun
    if (rw) objekWhere.rw = rw
    if (rt) objekWhere.rt = rt
    if (search) {
      objekWhere.OR = [
        { nop: { contains: search } },
        { namaWajibPajak: { contains: search } },
      ]
    }
    if (Object.keys(objekWhere).length > 0) {
      where.objekPajak = objekWhere
    }

    const data = await prisma.tagihan.findMany({
      where,
      include: { objekPajak: true },
      orderBy: { tahun: "desc" },
    })
    return NextResponse.json(data)
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
