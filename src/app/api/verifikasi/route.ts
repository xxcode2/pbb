import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getAuthUser } from "@/lib/auth"

export const runtime = "nodejs"

export async function POST(req: Request) {
  try {
    const user = getAuthUser(req)
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }
    const body = await req.json()
    const { pembayaranId, statusVerifikasi, catatan } = body
    if (!pembayaranId || !statusVerifikasi) {
      return NextResponse.json({ error: "pembayaranId dan statusVerifikasi wajib diisi" }, { status: 400 })
    }
    const pem = await prisma.pembayaran.findUnique({ where: { id: parseInt(pembayaranId) }, include: { tagihan: true } })
    if (!pem) return NextResponse.json({ error: "Pembayaran tidak ditemukan" }, { status: 404 })

    const updated = await prisma.pembayaran.update({
      where: { id: parseInt(pembayaranId) },
      data: {
        statusVerifikasi,
        tanggalVerifikasi: new Date(),
        adminVerifikasiId: user.id,
        catatan: catatan || pem.catatan,
      },
    })

    let tagihanStatus = pem.tagihan.status
    if (statusVerifikasi === "APPROVED") tagihanStatus = "LUNAS"
    if (statusVerifikasi === "REJECTED") tagihanStatus = "BELUM_BAYAR"

    await prisma.tagihan.update({
      where: { id: pem.tagihanId },
      data: { status: tagihanStatus },
    })

    return NextResponse.json(updated)
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
