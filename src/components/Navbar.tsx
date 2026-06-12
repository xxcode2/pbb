"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Home, LogIn, LogOut, LayoutDashboard, Users, Search } from "lucide-react";

export function Navbar() {
  const [user, setUser] = useState<any>(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const raw = localStorage.getItem("user");
    if (raw) setUser(JSON.parse(raw));
  }, [pathname]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    router.push("/");
  };

  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="sticky top-0 z-50 glass border-b border-gray-200/60"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-bold text-lg text-primary">
            <Home className="w-5 h-5" />
            <span>SIPBB Kasomalang Kulon</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-1 text-sm font-medium text-gray-700 hover:text-primary transition">
              <Search className="w-4 h-4" /> Cari
            </Link>
            {user?.role === "ADMIN" && (
              <Link href="/dashboard" className="flex items-center gap-1 text-sm font-medium text-gray-700 hover:text-primary transition">
                <LayoutDashboard className="w-4 h-4" /> Dashboard
              </Link>
            )}
            {user?.role === "RT" || user?.role === "KOLEKTOR" ? (
              <Link href="/petugas" className="flex items-center gap-1 text-sm font-medium text-gray-700 hover:text-primary transition">
                <Users className="w-4 h-4" /> Petugas
              </Link>
            ) : null}
            {!user ? (
              <Link href="/login" className="flex items-center gap-1 text-sm font-medium text-white bg-primary px-3 py-1.5 rounded-lg hover:bg-emerald-700 transition">
                <LogIn className="w-4 h-4" /> Masuk
              </Link>
            ) : (
              <div className="flex items-center gap-3">
                <span className="text-xs text-gray-500 hidden sm:inline">{user.nama}</span>
                <button onClick={handleLogout} className="flex items-center gap-1 text-sm font-medium text-red-600 hover:text-red-700 transition">
                  <LogOut className="w-4 h-4" /> Keluar
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.nav>
  );
}
