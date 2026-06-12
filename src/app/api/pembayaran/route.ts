import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getAuthUser } from "@/lib/auth"

export const runtime = "nodejs"

export async function GET(req: Request) {
  try {
    const user = getAuthUser(req)
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const where: any = {}
    if (user.role === "RT" || user.role === "KOLEKTOR") {
      where.petugasId = user.id
    }

    const data = await prisma.pembayaran.findMany({
      where,
      include: {
        tagihan: { include: { objekPajak: true } },
        petugas: { select: { id: true, nama: true, role: true } },
        adminVerifikasi: { select: { id: true, nama: true } },
      },
      orderBy: { tanggalBayar: "desc" },
    })
    return NextResponse.json(data)
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const user = getAuthUser(req)
    if (!user || (user.role !== "RT" && user.role !== "KOLEKTOR")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }
    const body = await req.json()
    const { tagihanId, buktiUrl, catatan } = body
    if (!tagihanId) return NextResponse.json({ error: "tagihanId wajib diisi" }, { status: 400 })

    const tagihan = await prisma.tagihan.findUnique({ where: { id: parseInt(tagihanId) } })
    if (!tagihan) return NextResponse.json({ error: "Tagihan tidak ditemukan" }, { status: 404 })
    if (tagihan.status === "LUNAS") return NextResponse.json({ error: "Tagihan sudah lunas" }, { status: 400 })

    const pembayaran = await prisma.pembayaran.create({
      data: {
        tagihanId: parseInt(tagihanId),
        petugasId: user.id,
        buktiUrl: buktiUrl || null,
        catatan: catatan || null,
        statusVerifikasi: "PENDING",
      },
    })

    await prisma.tagihan.update({
      where: { id: parseInt(tagihanId) },
      data: { status: "PENDING" },
    })

    return NextResponse.json(pembayaran)
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
