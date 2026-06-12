import { PrismaClient } from '@prisma/client'
import * as bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

const DUSUN = ['Kulon', 'Wetan', 'Tengah', 'Selatan', 'Utara']
const RW = ['01', '02', '03', '04']
const RT = ['01', '02', '03', '04', '05']
const NAMA = [
  'Ahmad Fauzi','Siti Aminah','Budi Santoso','Dewi Lestari','Eko Prasetyo',
  'Fitriani','Guntur Wibowo','Hadi Sucipto','Indah Permata','Joko Widodo',
  'Kartini','Lukman Hakim','Maya Sari','Nugroho','Olivia',
  'Putri Andini','Qori Anwar','Rudi Hartono','Sari Melati','Tono Suprianto',
  'Umar Bakri','Vina Panduwinata','Wawan Setiawan','Yani Susanti','Zainal Abidin',
  'Agus Salim','Bayu Aji','Citra Kirana','Dedi Kurniawan','Elisa',
  'Fajar Sidik','Gilang Ramadhan','Hesti','Irfan Hakim','Juminten',
  'Kuncoro','Lia Afifah','Maman','Nia Daniati','Oman',
  'Puput Novel','Qasim','Rina Amelia','Solehudin','Tini',
  'Ujang','Vivi','Wati','Yusuf','Zulfa'
]

function makeNop(dusunIdx: number, rwIdx: number, rtIdx: number, seq: number) {
  return `32.13.${String(dusunIdx+1).padStart(3,'0')}.${String(rwIdx+1).padStart(3,'0')}.${String(rtIdx+1).padStart(3,'0')}.${String(seq).padStart(4,'0')}-0`
}

async function main() {
  // seed users
  const admin = await prisma.user.create({
    data: {
      username: 'admin',
      nama: 'Admin Desa',
      password: await bcrypt.hash('admin123', 10),
      role: 'ADMIN',
    }
  })
  const kolektor = await prisma.user.create({
    data: {
      username: 'kolektor1',
      nama: 'Kolektor Desa',
      password: await bcrypt.hash('kolektor123', 10),
      role: 'KOLEKTOR',
    }
  })
  const rtUser = await prisma.user.create({
    data: {
      username: 'rt01',
      nama: 'Ketua RT 01',
      password: await bcrypt.hash('rt123', 10),
      role: 'RT',
      rt: '01',
      rw: '01',
      dusun: 'Kulon',
    }
  })

  console.log('Seeded users:', admin.username, kolektor.username, rtUser.username)

  let seq = 1
  for (let i = 0; i < NAMA.length; i++) {
    const dusun = DUSUN[i % DUSUN.length]
    const rw = RW[i % RW.length]
    const rt = RT[i % RT.length]
    const nop = makeNop(i % DUSUN.length, i % RW.length, i % RT.length, seq++)
    const luasTanah = 100 + Math.floor(Math.random()*400)
    const luasBangunan = 36 + Math.floor(Math.random()*100)
    const njopBumi = 100000 + Math.floor(Math.random()*200000)
    const njopBangunan = 500000 + Math.floor(Math.random()*1000000)

    const objek = await prisma.objekPajak.create({
      data: {
        nop,
        namaWajibPajak: NAMA[i],
        alamat: `Jl. Desa Kasomalang Kulon No. ${i+1}`,
        dusun,
        rw,
        rt,
        luasTanah,
        luasBangunan,
        njopBumi,
        njopBangunan,
      }
    })

    for (let tahun = 2020; tahun <= 2026; tahun++) {
      const pokok = Math.round((luasTanah*njopBumi + luasBangunan*njopBangunan) * 0.001)
      const denda = tahun < 2024 ? Math.round(pokok * 0.02 * (2024 - tahun)) : 0
      await prisma.tagihan.create({
        data: {
          objekPajakId: objek.id,
          tahun,
          pokok,
          denda,
          status: 'BELUM_BAYAR',
        }
      })
    }
  }

  console.log('Seeded 50 objects with 7 years each.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
