import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export const runtime = "nodejs"

export async function GET() {
  try {
    const totalObjek = await prisma.objekPajak.count()

    const belum = await prisma.tagihan.aggregate({ where: { status: "BELUM_BAYAR" }, _sum: { pokok: true, denda: true } })
    const pending = await prisma.tagihan.aggregate({ where: { status: "PENDING" }, _sum: { pokok: true, denda: true } })
    const lunas = await prisma.tagihan.aggregate({ where: { status: "LUNAS" }, _sum: { pokok: true, denda: true } })

    const totalBelum = (belum._sum.pokok || 0) + (belum._sum.denda || 0)
    const totalPending = (pending._sum.pokok || 0) + (pending._sum.denda || 0)
    const totalLunas = (lunas._sum.pokok || 0) + (lunas._sum.denda || 0)

    const totalTunggakan = totalBelum + totalPending

    const perDusun = await prisma.$queryRaw<Array<{ dusun: string; total: number }>>`
      SELECT op.dusun, SUM(t.pokok + t.denda) as total
      FROM Tagihan t
      JOIN ObjekPajak op ON t.objekPajakId = op.id
      WHERE t.status != 'LUNAS'
      GROUP BY op.dusun
      ORDER BY total DESC
    `

    const perRw = await prisma.$queryRaw<Array<{ rw: string; total: number }>>`
      SELECT op.rw, SUM(t.pokok + t.denda) as total
      FROM Tagihan t
      JOIN ObjekPajak op ON t.objekPajakId = op.id
      WHERE t.status != 'LUNAS'
      GROUP BY op.rw
      ORDER BY total DESC
    `

    const perRt = await prisma.$queryRaw<Array<{ rt: string; total: number }>>`
      SELECT op.rt, SUM(t.pokok + t.denda) as total
      FROM Tagihan t
      JOIN ObjekPajak op ON t.objekPajakId = op.id
      WHERE t.status != 'LUNAS'
      GROUP BY op.rt
      ORDER BY total DESC
    `

    const yearly = await prisma.$queryRaw<Array<{ tahun: number; total: number }>>`
      SELECT tahun, SUM(pokok + denda) as total
      FROM Tagihan
      WHERE status != 'LUNAS'
      GROUP BY tahun
      ORDER BY tahun
    `

    const totalTagihan = await prisma.tagihan.count()
    const totalLunasCount = await prisma.tagihan.count({ where: { status: "LUNAS" } })
    const totalPendingCount = await prisma.tagihan.count({ where: { status: "PENDING" } })
    const totalBelumCount = await prisma.tagihan.count({ where: { status: "BELUM_BAYAR" } })

    return NextResponse.json({
      totalObjek,
      totalTagihan,
      totalBelumCount,
      totalPendingCount,
      totalLunasCount,
      totalTunggakan,
      totalLunas,
      totalPending,
      perDusun,
      perRw,
      perRt,
      yearly,
    })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
