"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Home, AlertCircle, CheckCircle, Clock, Receipt,
  TrendingUp, MapPin, Search, Check, X, ChevronDown, ChevronUp
} from "lucide-react";
import AnimatedNumber from "@/components/AnimatedNumber";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell, Legend
} from "recharts";

type Stats = {
  totalObjek: number;
  totalTagihan: number;
  totalBelumCount: number;
  totalPendingCount: number;
  totalLunasCount: number;
  totalTunggakan: number;
  totalLunas: number;
  totalPending: number;
  perDusun: { dusun: string; total: number }[];
  perRw: { rw: string; total: number }[];
  perRt: { rt: string; total: number }[];
  yearly: { tahun: number; total: number }[];
};

type PembayaranItem = {
  id: number;
  tanggalBayar: string;
  buktiUrl?: string;
  statusVerifikasi: string;
  catatan?: string;
  tagihan: {
    id: number;
    tahun: number;
    pokok: number;
    denda: number;
    objekPajak: {
      nop: string;
      namaWajibPajak: string;
      dusun: string;
      rw: string;
      rt: string;
    };
  };
  petugas: { id: number; nama: string; role: string };
};

const STATUS_COLORS: Record<string, string> = {
  BELUM_BAYAR: "#ef4444",
  PENDING: "#f59e0b",
  LUNAS: "#22c55e",
};

const COLORS = ["#0f766e", "#14b8a6", "#2dd4bf", "#5eead4", "#99f6e4"];

export default function AdminDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [payments, setPayments] = useState<PembayaranItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedPayment, setSelectedPayment] = useState<number | null>(null);

  useEffect(() => {
    const raw = localStorage.getItem("user");
    const token = localStorage.getItem("token");
    if (!raw || !token) { router.push("/login"); return; }
    const u = JSON.parse(raw);
    if (u.role !== "ADMIN") { router.push("/"); return; }
    setUser(u);
    fetchData(token);
  }, [router]);

  const fetchData = async (token: string) => {
    setLoading(true);
    try {
      const [sRes, pRes] = await Promise.all([
        fetch("/api/stats"),
        fetch("/api/pembayaran", { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      const sData = await sRes.json();
      const pData = await pRes.json();
      setStats(sData);
      setPayments(Array.isArray(pData) ? pData : []);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const verify = async (id: number, status: string) => {
    const token = localStorage.getItem("token");
    if (!token) return;
    const res = await fetch("/api/verifikasi", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ pembayaranId: id, statusVerifikasi: status, catatan: "" }),
    });
    if (res.ok) {
      await fetchData(token);
    }
  };

  const filteredPayments = useMemo(() => {
    const term = search.toLowerCase();
    return payments.filter((p) =>
      p.tagihan.objekPajak.namaWajibPajak.toLowerCase().includes(term) ||
      p.tagihan.objekPajak.nop.toLowerCase().includes(term)
    );
  }, [payments, search]);

  const pieData = useMemo(() => {
    if (!stats) return [];
    return [
      { name: "Belum Bayar", value: stats.totalBelumCount, color: STATUS_COLORS.BELUM_BAYAR },
      { name: "Pending", value: stats.totalPendingCount, color: STATUS_COLORS.PENDING },
      { name: "Lunas", value: stats.totalLunasCount, color: STATUS_COLORS.LUNAS },
    ];
  }, [stats]);

  if (!user) return null;

  return (
    <div className="pb-12 space-y-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="pt-6">
        <h1 className="text-2xl font-extrabold text-gray-900">Dashboard Admin</h1>
        <p className="text-sm text-gray-500">Ringkasan data PBB dan verifikasi pembayaran.</p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats && [
          { label: "Objek Pajak", value: stats.totalObjek, icon: Home, color: "text-emerald-700", bg: "bg-emerald-50" },
          { label: "Total Tunggakan", value: stats.totalTunggakan, icon: AlertCircle, color: "text-red-700", bg: "bg-red-50" },
          { label: "Sudah Lunas", value: stats.totalLunas, icon: CheckCircle, color: "text-emerald-700", bg: "bg-emerald-50" },
          { label: "Menunggu Verifikasi", value: stats.totalPending, icon: Clock, color: "text-amber-700", bg: "bg-amber-50" },
        ].map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * i }}
            className="glass rounded-2xl p-5 border border-gray-200/60 cardHover"
          >
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-xl ${s.bg}`}><s.icon className={`w-5 h-5 ${s.color}`} /></div>
              <div>
                <div className="text-sm text-gray-500">{s.label}</div>
                <div className="text-2xl font-bold text-gray-900">
                  <AnimatedNumber value={s.value} prefix={s.label.includes("Objek") ? "" : "Rp "} />
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div className="lg:col-span-2 glass rounded-2xl p-5 border border-gray-200/60">
          <div className="flex items-center gap-2 mb-4"><TrendingUp className="w-5 h-5 text-primary" /><h2 className="font-semibold text-gray-900">Tunggakan per Dusun</h2></div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.perDusun || []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="dusun" /><YAxis tickFormatter={(v) => `Rp ${(v/1_000_000).toFixed(0)}M`} />
                <Tooltip formatter={(value: any) => [`Rp ${value.toLocaleString("id-ID")}`, "Total"]} />
                <Bar dataKey="total" radius={[6,6,0,0]}>{(stats?.perDusun || []).map((_, i) => <Cell key={`c-${i}`} fill={COLORS[i%COLORS.length]} />)}</Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
        <motion.div className="glass rounded-2xl p-5 border border-gray-200/60">
          <h2 className="font-semibold text-gray-900 mb-4">Status Tagihan</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} innerRadius={50} paddingAngle={3}>{pieData.map((e,i)=><Cell key={i} fill={e.color}/>)}</Pie>
                <Legend /><Tooltip formatter={(value: any, name: any)=>[`${value}`,name]}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div className="glass rounded-2xl p-5 border border-gray-200/60">
          <h2 className="font-semibold text-gray-900 mb-4">Tunggakan per Tahun</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.yearly || []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="tahun" /><YAxis tickFormatter={(v) => `Rp ${(v/1_000_000).toFixed(0)}M`} />
                <Tooltip formatter={(value: any) => [`Rp ${value.toLocaleString("id-ID")}`, "Total"]} />
                <Bar dataKey="total" radius={[6,6,0,0]} fill="#14b8a6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
        <motion.div className="glass rounded-2xl p-5 border border-gray-200/60">
          <h2 className="font-semibold text-gray-900 mb-4">Tunggakan per RT</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.perRt || []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="rt" /><YAxis tickFormatter={(v) => `Rp ${(v/1_000_000).toFixed(0)}M`} />
                <Tooltip formatter={(value: any) => [`Rp ${value.toLocaleString("id-ID")}`, "Total"]} />
                <Bar dataKey="total" radius={[6,6,0,0]} fill="#0f766e" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Pending Payments */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-2xl p-6 border border-gray-200/60">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <Receipt className="w-5 h-5 text-primary" />
            <h2 className="font-semibold text-gray-900">Verifikasi Pembayaran</h2>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari NOP / Nama..."
              className="pl-9 pr-4 py-2 rounded-xl border border-gray-200 bg-white/80 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>
        </div>
        {loading ? <div className="text-sm text-gray-500 animate-pulse">Memuat...</div> : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-4 py-3 text-left font-medium rounded-l-lg">Tanggal</th>
                  <th className="px-4 py-3 text-left font-medium">NOP / Nama</th>
                  <th className="px-4 py-3 text-left font-medium">Petugas</th>
                  <th className="px-4 py-3 text-right font-medium">Nominal</th>
                  <th className="px-4 py-3 text-center font-medium">Bukti</th>
                  <th className="px-4 py-3 text-center font-medium rounded-r-lg">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredPayments.length === 0 && <tr><td colSpan={6} className="px-4 py-6 text-center text-gray-500">Tidak ada data.</td></tr>}
                {filteredPayments.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50 transition">
                    <td className="px-4 py-3 whitespace-nowrap text-gray-600">{new Date(p.tanggalBayar).toLocaleDateString("id-ID")}</td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-900">{p.tagihan.objekPajak.namaWajibPajak}</div>
                      <div className="text-xs text-gray-500 font-mono">{p.tagihan.objekPajak.nop}</div>
                      <div className="text-xs text-gray-400 flex items-center gap-1"><MapPin className="w-3 h-3" /> {p.tagihan.objekPajak.dusun} / RW{p.tagihan.objekPajak.rw} / RT{p.tagihan.objekPajak.rt}</div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap"><span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${p.petugas.role==="RT"? "bg-blue-50 text-blue-700" : "bg-purple-50 text-purple-700"}`}>{p.petugas.nama}</span></td>
                    <td className="px-4 py-3 text-right font-semibold text-gray-900">Rp {(p.tagihan.pokok + p.tagihan.denda).toLocaleString("id-ID")}</td>
                    <td className="px-4 py-3 text-center">
                      {p.buktiUrl ? <a href={p.buktiUrl} target="_blank" rel="noreferrer" className="text-primary underline text-xs">Lihat</a> : <span className="text-gray-400 text-xs">-</span>}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {p.statusVerifikasi === "PENDING" ? (
                        <div className="flex items-center justify-center gap-2">
                          <button onClick={() => verify(p.id, "APPROVED")} className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700"><Check className="w-3 h-3" /> Setuju</button>
                          <button onClick={() => verify(p.id, "REJECTED")} className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold bg-red-600 text-white hover:bg-red-700"><X className="w-3 h-3" /> Tolak</button>
                        </div>
                      ) : (
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${p.statusVerifikasi==="APPROVED"? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>{p.statusVerifikasi}</span>
                      )}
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
