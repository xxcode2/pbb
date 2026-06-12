"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, Upload, CheckCircle, Clock, AlertCircle, Receipt,
  MapPin, ChevronDown, ChevronUp, X, FileImage, UserCheck
} from "lucide-react";

type TagihanItem = {
  id: number;
  tahun: number;
  pokok: number;
  denda: number;
  status: string;
  objekPajak: {
    nop: string;
    namaWajibPajak: string;
    alamat: string;
    dusun: string;
    rw: string;
    rt: string;
  };
};

type PaymentItem = {
  id: number;
  tanggalBayar: string;
  tanggalVerifikasi?: string;
  buktiUrl?: string;
  statusVerifikasi: string;
  catatan?: string;
  tagihan: {
    tahun: number;
    pokok: number;
    denda: number;
    objekPajak: { nop: string; namaWajibPajak: string };
  };
};

export default function PetugasPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [token, setToken] = useState<string>("");
  const [search, setSearch] = useState("");
  const [tagihanList, setTagihanList] = useState<TagihanItem[]>([]);
  const [payments, setPayments] = useState<PaymentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState<number | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [catatan, setCatatan] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const raw = localStorage.getItem("user");
    const t = localStorage.getItem("token");
    if (!raw || !t) { router.push("/login"); return; }
    const u = JSON.parse(raw);
    if (u.role !== "RT" && u.role !== "KOLEKTOR") { router.push("/"); return; }
    setUser(u);
    setToken(t);
    loadAll(t);
  }, [router]);

  const loadAll = async (t: string) => {
    setLoading(true);
    try {
      const [tRes, pRes] = await Promise.all([
        fetch("/api/tagihan?status=BELUM_BAYAR", { headers: { Authorization: `Bearer ${t}` } }),
        fetch("/api/pembayaran", { headers: { Authorization: `Bearer ${t}` } }),
      ]);
      const tData = await tRes.json();
      const pData = await pRes.json();
      setTagihanList(Array.isArray(tData) ? tData : []);
      setPayments(Array.isArray(pData) ? pData : []);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const filtered = useMemo(() => {
    const term = search.toLowerCase();
    return tagihanList.filter((t) =>
      t.objekPajak.nop.toLowerCase().includes(term) ||
      t.objekPajak.namaWajibPajak.toLowerCase().includes(term)
    );
  }, [tagihanList, search]);

  const submitPayment = async (tagihanId: number) => {
    setSaving(true);
    try {
      let buktiUrl = "";
      if (file) {
        const form = new FormData();
        form.append("file", file);
        const up = await fetch("/api/upload", { method: "POST", body: form, headers: { Authorization: `Bearer ${token}` } });
        const upData = await up.json();
        if (upData.url) buktiUrl = upData.url;
      }
      const res = await fetch("/api/pembayaran", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ tagihanId, buktiUrl, catatan }),
      });
      if (res.ok) {
        setShowForm(null);
        setFile(null);
        setCatatan("");
        await loadAll(token);
      } else {
        const d = await res.json();
        alert(d.error || "Gagal menyimpan");
      }
    } catch (e) {
      alert("Server error");
    }
    setSaving(false);
  };

  if (!user) return null;

  return (
    <div className="pb-12 space-y-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="pt-6">
        <h1 className="text-2xl font-extrabold text-gray-900">Dashboard Petugas</h1>
        <p className="text-sm text-gray-500">Input pembayaran dan lihat riwayat verifikasi.</p>
      </motion.div>

      {/* Search tagihan */}
      <motion.div className="glass rounded-2xl p-6 border border-gray-200/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="flex items-center gap-2 mb-4">
          <Receipt className="w-5 h-5 text-primary" />
          <h2 className="font-semibold text-gray-900">Daftar Tagihan Belum Lunas</h2>
        </div>
        <div className="flex gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari NOP atau Nama Wajib Pajak..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 bg-white/80 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>
        </div>
        {loading ? <div className="text-sm text-gray-500 animate-pulse">Memuat data...</div> : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-4 py-3 text-left font-medium rounded-l-lg">NOP / Nama</th>
                  <th className="px-4 py-3 text-left font-medium">Wilayah</th>
                  <th className="px-4 py-3 text-right font-medium">Pokok</th>
                  <th className="px-4 py-3 text-right font-medium">Denda</th>
                  <th className="px-4 py-3 text-right font-medium">Total</th>
                  <th className="px-4 py-3 text-center font-medium rounded-r-lg">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.length === 0 && <tr><td colSpan={6} className="px-4 py-6 text-center text-gray-500">Tidak ada data.</td></tr>}
                {filtered.map((t) => (
                  <tr key={t.id} className="hover:bg-gray-50 transition">
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-900">{t.objekPajak.namaWajibPajak}</div>
                      <div className="text-xs text-gray-500 font-mono">{t.objekPajak.nop}</div>
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      <div className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-gray-400" /> {t.objekPajak.dusun} / RW{t.objekPajak.rw} / RT{t.objekPajak.rt}</div>
                    </td>
                    <td className="px-4 py-3 text-right">Rp {t.pokok.toLocaleString("id-ID")}</td>
                    <td className="px-4 py-3 text-right">Rp {t.denda.toLocaleString("id-ID")}</td>
                    <td className="px-4 py-3 text-right font-semibold text-gray-900">Rp {(t.pokok + t.denda).toLocaleString("id-ID")}</td>
                    <td className="px-4 py-3 text-center">
                      <button onClick={() => { setShowForm(showForm === t.id ? null : t.id); setFile(null); setCatatan(""); }} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-primary text-white hover:bg-emerald-700 transition">
                        {showForm === t.id ? <><ChevronUp className="w-3 h-3" /> Tutup</> : <><ChevronDown className="w-3 h-3" /> Bayar</>}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <AnimatePresence>
          {showForm !== null && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <div className="mt-4 p-4 rounded-xl bg-gray-50 border border-gray-200">
                <h3 className="text-sm font-semibold text-gray-900 mb-3">Formulir Pembayaran</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Bukti Pembayaran</label>
                    <div className="flex items-center gap-2">
                      <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 bg-white text-xs font-medium text-gray-700 hover:bg-gray-50 cursor-pointer">
                        <FileImage className="w-4 h-4 text-gray-400" /> Pilih File
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => setFile(e.target.files?.[0] || null)} />
                      </label>
                      {file && <span className="text-xs text-gray-600">{file.name}</span>}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Catatan</label>
                    <input value={catatan} onChange={(e) => setCatatan(e.target.value)} placeholder="Opsional" className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" />
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <button onClick={() => submitPayment(showForm)} disabled={saving} className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-emerald-700 transition disabled:opacity-60">
                    <Upload className="w-3.5 h-3.5" /> {saving ? "Mengunggah..." : "Simpan Pembayaran"}
                  </button>
                  <button onClick={() => setShowForm(null)} className="px-4 py-2 rounded-lg border border-gray-200 text-xs font-medium text-gray-700 hover:bg-gray-50">Batal</button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Riwayat Pembayaran */}
      <motion.div className="glass rounded-2xl p-6 border border-gray-200/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
        <div className="flex items-center gap-2 mb-4">
          <UserCheck className="w-5 h-5 text-primary" />
          <h2 className="font-semibold text-gray-900">Riwayat Pembayaran Saya</h2>
        </div>
        {loading ? <div className="text-sm text-gray-500 animate-pulse">Memuat...</div> : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-4 py-3 text-left font-medium rounded-l-lg">Tanggal</th>
                  <th className="px-4 py-3 text-left font-medium">NOP / Nama</th>
                  <th className="px-4 py-3 text-right font-medium">Nominal</th>
                  <th className="px-4 py-3 text-center font-medium">Bukti</th>
                  <th className="px-4 py-3 text-center font-medium rounded-r-lg">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {payments.length === 0 && <tr><td colSpan={5} className="px-4 py-6 text-center text-gray-500">Belum ada pembayaran.</td></tr>}
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50 transition">
                    <td className="px-4 py-3 whitespace-nowrap text-gray-600">{new Date(p.tanggalBayar).toLocaleDateString("id-ID")}</td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-900">{p.tagihan.objekPajak.namaWajibPajak}</div>
                      <div className="text-xs text-gray-500 font-mono">{p.tagihan.objekPajak.nop} · Thn {p.tagihan.tahun}</div>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-gray-900">Rp {(p.tagihan.pokok + p.tagihan.denda).toLocaleString("id-ID")}</td>
                    <td className="px-4 py-3 text-center">{p.buktiUrl ? <a href={p.buktiUrl} target="_blank" rel="noreferrer" className="text-primary underline text-xs">Lihat</a> : <span className="text-gray-400 text-xs">-</span>}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${p.statusVerifikasi==="APPROVED"? "bg-emerald-50 text-emerald-700" : p.statusVerifikasi==="REJECTED"? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700"}`}>
                        {p.statusVerifikasi==="APPROVED" ? <CheckCircle className="w-3 h-3"/> : p.statusVerifikasi==="REJECTED" ? <X className="w-3 h-3"/> : <Clock className="w-3 h-3"/>}
                        {p.statusVerifikasi}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </div>
  );
}
