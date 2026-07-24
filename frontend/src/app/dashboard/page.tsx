"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { apiFetch } from "@/lib/api";
import Navbar from "@/components/Navbar";

interface DashboardStats {
  totalKegiatan: number;
  totalPeserta: number;
  totalUser: number;
  totalJenisKegiatan: number;
  kegiatanByStatus: { status: string; jumlah: number }[];
  kegiatanTerbaru: {
    id: number;
    judul: string;
    tanggal: string;
    status: string;
    nama_jenis: string;
  }[];
}

const statusColors: Record<string, string> = {
  draft: "bg-gray-100 text-gray-700",
  berjalan: "bg-blue-100 text-blue-700",
  selesai: "bg-green-100 text-green-700",
  dibatalkan: "bg-red-100 text-red-700",
};

export default function DashboardPage() {
  const { user, checked } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (checked && user) {
      apiFetch<DashboardStats>("/dashboard/stats")
        .then(setStats)
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [checked, user]);

  if (!checked || !user) return null;

  return (
    <>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
        <p className="text-gray-600 mb-6">
          Selamat datang, <strong>{user.nama}</strong>! Anda login sebagai <strong className="capitalize">{user.role}</strong>.
        </p>

        {loading ? (
          <div className="text-center py-8 text-gray-500">Memuat statistik...</div>
        ) : stats ? (
          <>
            {/* Kartu Statistik */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <div className="bg-white rounded border shadow-sm p-5">
                <p className="text-sm text-gray-500 mb-1">Total Kegiatan</p>
                <p className="text-3xl font-bold text-blue-600">{stats.totalKegiatan}</p>
              </div>
              <div className="bg-white rounded border shadow-sm p-5">
                <p className="text-sm text-gray-500 mb-1">Total Peserta</p>
                <p className="text-3xl font-bold text-green-600">{stats.totalPeserta}</p>
              </div>
              <div className="bg-white rounded border shadow-sm p-5">
                <p className="text-sm text-gray-500 mb-1">Jenis Kegiatan</p>
                <p className="text-3xl font-bold text-purple-600">{stats.totalJenisKegiatan}</p>
              </div>
              <div className="bg-white rounded border shadow-sm p-5">
                <p className="text-sm text-gray-500 mb-1">Total User</p>
                <p className="text-3xl font-bold text-orange-600">{stats.totalUser}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Distribusi Status Kegiatan */}
              <div className="bg-white rounded border shadow-sm p-5">
                <h2 className="text-lg font-semibold mb-4">Distribusi Status Kegiatan</h2>
                {stats.kegiatanByStatus.length === 0 ? (
                  <p className="text-gray-500 text-sm">Belum ada data kegiatan</p>
                ) : (
                  <div className="space-y-3">
                    {stats.kegiatanByStatus.map((s) => (
                      <div key={s.status} className="flex items-center justify-between">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${statusColors[s.status] || "bg-gray-100 text-gray-700"}`}>
                          {s.status}
                        </span>
                        <span className="text-lg font-semibold">{s.jumlah}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Kegiatan Terbaru */}
              <div className="bg-white rounded border shadow-sm p-5">
                <h2 className="text-lg font-semibold mb-4">Kegiatan Terbaru</h2>
                {stats.kegiatanTerbaru.length === 0 ? (
                  <p className="text-gray-500 text-sm">Belum ada kegiatan</p>
                ) : (
                  <div className="space-y-3">
                    {stats.kegiatanTerbaru.map((k) => (
                      <div key={k.id} className="flex items-start justify-between border-b pb-3 last:border-b-0 last:pb-0">
                        <div>
                          <p className="font-medium text-sm">{k.judul}</p>
                          <p className="text-xs text-gray-500">{k.nama_jenis} &middot; {new Date(k.tanggal).toLocaleDateString("id-ID")}</p>
                        </div>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${statusColors[k.status] || "bg-gray-100 text-gray-700"}`}>
                          {k.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="bg-white p-6 rounded border shadow-sm">
            <p>Gunakan menu di atas untuk bernavigasi ke halaman Manajemen Kegiatan, Jenis Kegiatan, 
              {user.role === "admin" && " dan Manajemen User."}
            </p>
          </div>
        )}
      </div>
    </>
  );
}
