"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Search, MapPin, Home, Receipt, AlertCircle, CheckCircle, Clock, TrendingUp } from "lucide-react";
import AnimatedNumber from "@/components/AnimatedNumber";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, Legend } from "recharts";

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

const COLORS = ["#0f766e", "#14b8a6", "#2dd4bf", "#5eead4", "#99f6e4"];
const STATUS_COLORS: Record<string, string> = {
  BELUM_BAYAR: "#ef4444",
  PENDING: "#f59e0b",
  LUNAS: "#22c55e",
};

export default function HomePage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [filters, setFilters] = useState({ search: "", dusun: "", rw: "", rt: "" });
  const [filterOptions, setFilterOptions] = useState<{ dusun: string[]; rw: string[]; rt: string[] }>({ dusun: [], rw: [], rt: [] });
  const [results, setResults] = useState<TagihanItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/stats")
      .then((r) => r.json())
      .then(setStats)
      .catch(console.error);
    fetch("/api/filters")
      .then((r) => r.json())
      .then(setFilterOptions)
      .catch(console.error);
    handleSearch();
  }, []);

  const handleSearch = () => {
    setLoading(true);
    const qs = new URLSearchParams();
    if (filters.search) qs.set("search", filters.search);
    if (filters.dusun) qs.set("dusun", filters.dusun);
    if (filters.rw) qs.set("rw", filters.rw);
    if (filters.rt) qs.set("rt", filters.rt);
    fetch(`/api/tagihan?${qs.toString()}`)
      .then((r) => r.json())
      .then((data) => {
        setResults(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  const grouped = useMemo(() => {
    const map = new Map<string, { objek: TagihanItem["objekPajak"]; items: TagihanItem[] }>();
    results.forEach((t) => {
      const key = t.objekPajak.nop;
      if (!map.has(key)) map.set(key, { objek: t.objekPajak, items: [] });
      map.get(key)!.items.push(t);
    });
    return Array.from(map.values()).map((g) => ({
      ...g.objek,
      totalTunggakan: g.items.reduce((sum, it) => (it.status !== "LUNAS" ? sum + it.pokok + it.denda : sum), 0),
      counts: {
        BELUM_BAYAR: g.items.filter((it) => it.status === "BELUM_BAYAR").length,
        PENDING: g.items.filter((it) => it.status === "PENDING").length,
        LUNAS: g.items.filter((it) => it.status === "LUNAS").length,
      },
      items: g.items.sort((a, b) => b.tahun - a.tahun),
    }));
  }, [results]);

  const pieData = useMemo(() => {
    if (!stats) return [];
    return [
      { name: "Belum Bayar", value: stats.totalBelumCount, color: STATUS_COLORS.BELUM_BAYAR },
      { name: "Pending", value: stats.totalPendingCount, color: STATUS_COLORS.PENDING },
      { name: "Lunas", value: stats.totalLunasCount, color: STATUS_COLORS.LUNAS },
    ];
  }, [stats]);

  return (
    <div className="pb-12 space-y-10">
      {/* Hero */}
      <section className="relative overflow-hidden bg-primary text-white">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 2px 2px, rgba(255,255,255,0.15) 1px, transparent 0)", backgroundSize: "32px 32px" }} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
              Sistem Informasi PBB
            </h1>
            <p className="mt-4 text-lg sm:text-xl text-emerald-100 max-w-2xl">
              Desa Kasomalang Kulon — Transparansi data pajak bumi dan bangunan untuk seluruh masyarakat.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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
                <div className={`p-2.5 rounded-xl ${s.bg}`}>
                  <s.icon className={`w-5 h-5 ${s.color}`} />
                </div>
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
      </section>

      {/* Charts */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <motion.div className="lg:col-span-2 glass rounded-2xl p-5 border border-gray-200/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-5 h-5 text-primary" />
              <h2 className="font-semibold text-gray-900">Tunggakan per Dusun</h2>
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats?.perDusun || []}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="dusun" />
                  <YAxis tickFormatter={(v) => `Rp ${(v / 1_000_000).toFixed(0)}M`} />
                  <Tooltip formatter={(value: any) => [`Rp ${value.toLocaleString("id-ID")}`, "Total"]} />
                  <Bar dataKey="total" radius={[6, 6, 0, 0]}>
                    {(stats?.perDusun || []).map((_, i) => <Cell key={`c-${i}`} fill={COLORS[i % COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          <motion.div className="glass rounded-2xl p-5 border border-gray-200/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
            <h2 className="font-semibold text-gray-900 mb-4">Status Tagihan</h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} innerRadius={50} paddingAngle={3}>
                    {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Legend />
                  <Tooltip formatter={(value: any, name: any) => [`${value}`, name]} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          <motion.div className="glass rounded-2xl p-5 border border-gray-200/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
            <h2 className="font-semibold text-gray-900 mb-4">Tunggakan per Tahun</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats?.yearly || []}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="tahun" />
                  <YAxis tickFormatter={(v) => `Rp ${(v / 1_000_000).toFixed(0)}M`} />
                  <Tooltip formatter={(value: any) => [`Rp ${value.toLocaleString("id-ID")}`, "Total"]} />
                  <Bar dataKey="total" radius={[6, 6, 0, 0]} fill="#14b8a6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          <motion.div className="glass rounded-2xl p-5 border border-gray-200/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
            <h2 className="font-semibold text-gray-900 mb-4">Tunggakan per RW</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats?.perRw || []}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="rw" />
                  <YAxis tickFormatter={(v) => `Rp ${(v / 1_000_000).toFixed(0)}M`} />
                  <Tooltip formatter={(value: any) => [`Rp ${value.toLocaleString("id-ID")}`, "Total"]} />
                  <Bar dataKey="total" radius={[6, 6, 0, 0]} fill="#0f766e" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Search */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="glass rounded-2xl p-6 border border-gray-200/60">
          <div className="flex items-center gap-2 mb-4">
            <Search className="w-5 h-5 text-primary" />
            <h2 className="font-semibold text-gray-900">Cari Data Wajib Pajak</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <input
              value={filters.search}
              onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              placeholder="NOP atau Nama..."
              className="lg:col-span-2 px-4 py-2.5 rounded-xl border border-gray-200 bg-white/80 focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
            <select
              value={filters.dusun}
              onChange={(e) => setFilters((f) => ({ ...f, dusun: e.target.value }))}
              className="px-3 py-2.5 rounded-xl border border-gray-200 bg-white/80 focus:outline-none focus:ring-2 focus:ring-primary/40"
            >
              <option value="">Semua Dusun</option>
              {filterOptions.dusun.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <select
              value={filters.rw}
              onChange={(e) => setFilters((f) => ({ ...f, rw: e.target.value }))}
              className="px-3 py-2.5 rounded-xl border border-gray-200 bg-white/80 focus:outline-none focus:ring-2 focus:ring-primary/40"
            >
              <option value="">Semua RW</option>
              {filterOptions.rw.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <select
              value={filters.rt}
              onChange={(e) => setFilters((f) => ({ ...f, rt: e.target.value }))}
              className="px-3 py-2.5 rounded-xl border border-gray-200 bg-white/80 focus:outline-none focus:ring-2 focus:ring-primary/40"
            >
              <option value="">Semua RT</option>
              {filterOptions.rt.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div className="mt-4 flex justify-end">
            <button
              onClick={handleSearch}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-emerald-700 transition"
            >
              <Search className="w-4 h-4" /> Cari
            </button>
          </div>

          {loading && <div className="mt-6 text-sm text-gray-500 animate-pulse">Memuat data...</div>}

          {!loading && grouped.length > 0 && (
            <div className="mt-6 overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium rounded-l-lg">NOP</th>
                    <th className="px-4 py-3 text-left font-medium">Nama</th>
                    <th className="px-4 py-3 text-left font-medium">Alamat</th>
                    <th className="px-4 py-3 text-left font-medium">Wilayah</th>
                    <th className="px-4 py-3 text-right font-medium">Tunggakan</th>
                    <th className="px-4 py-3 text-center font-medium rounded-r-lg">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {grouped.map((row, idx) => (
                    <tr key={idx} className="hover:bg-gray-50 transition">
                      <td className="px-4 py-3 font-mono text-gray-700">{row.nop}</td>
                      <td className="px-4 py-3 font-medium text-gray-900">{row.namaWajibPajak}</td>
                      <td className="px-4 py-3 text-gray-600">{row.alamat}</td>
                      <td className="px-4 py-3 text-gray-600">
                        <div className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-gray-400" />
                          <span>{row.dusun} / RW{row.rw} / RT{row.rt}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-red-600">Rp {row.totalTunggakan.toLocaleString("id-ID")}</td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          {row.counts.BELUM_BAYAR > 0 && <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-red-50 text-red-700">{row.counts.BELUM_BAYAR} belum</span>}
                          {row.counts.PENDING > 0 && <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700">{row.counts.PENDING} pending</span>}
                          {row.counts.LUNAS > 0 && <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700">{row.counts.LUNAS} lunas</span>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!loading && grouped.length === 0 && (
            <div className="mt-6 text-sm text-gray-500">Tidak ada data ditemukan.</div>
          )}
        </motion.div>
      </section>
    </div>
  );
}
