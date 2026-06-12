import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export const runtime = "nodejs"

export async function GET() {
  try {
    const dusunRaw = await prisma.objekPajak.findMany({ distinct: ["dusun"], select: { dusun: true } })
    const rwRaw = await prisma.objekPajak.findMany({ distinct: ["rw"], select: { rw: true } })
    const rtRaw = await prisma.objekPajak.findMany({ distinct: ["rt"], select: { rt: true } })
    const dusun = dusunRaw.map(d => d.dusun).sort()
    const rw = rwRaw.map(r => r.rw).sort()
    const rt = rtRaw.map(r => r.rt).sort()
    return NextResponse.json({ dusun, rw, rt })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
