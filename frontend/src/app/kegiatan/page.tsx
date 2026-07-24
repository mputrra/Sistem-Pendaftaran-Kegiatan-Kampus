"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import Navbar from "@/components/Navbar";

interface JenisKegiatan {
  id: number;
  nama_jenis: string;
}

interface Kegiatan {
  id: number;
  judul: string;
  jenis_kegiatan_id: number;
  nama_jenis: string;
  tanggal: string;
  lokasi: string | null;
  status: string;
  poster: string | null;
}

interface KegiatanResponse {
  data: Kegiatan[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL?.replace("/api", "") || "http://localhost:3000";

export default function KegiatanListPage() {
  const { user } = useAuth();

  const [jenisList, setJenisList] = useState<JenisKegiatan[]>([]);
  const [data, setData] = useState<Kegiatan[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [search, setSearch] = useState("");
  const [jenisFilter, setJenisFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    apiFetch<JenisKegiatan[]>("/jenis-kegiatan")
      .then(setJenisList)
      .catch(() => {});
  }, []);

  const loadKegiatan = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (jenisFilter) params.set("jenis_kegiatan_id", jenisFilter);
      if (statusFilter) params.set("status", statusFilter);
      params.set("page", String(page));
      params.set("limit", "10");

      const res = await apiFetch<KegiatanResponse>(`/kegiatan?${params.toString()}`);
      setData(res.data);
      setTotalPages(res.pagination.totalPages);
    } catch (err: any) {
      setErrorMsg(err.message || "Gagal memuat data kegiatan");
    } finally {
      setLoading(false);
    }
  }, [search, jenisFilter, statusFilter, page]);

  useEffect(() => {
    loadKegiatan();
  }, [loadKegiatan]);

  const handleDelete = async (id: number, judul: string) => {
    if (!confirm(`Yakin hapus kegiatan "${judul}"?`)) return;
    try {
      await apiFetch(`/kegiatan/${id}`, { method: "DELETE" });
      loadKegiatan();
    } catch (err: any) {
      alert(err.message || "Gagal menghapus");
    }
  };

  const canEdit = user?.role === "admin" || user?.role === "operator";
  const canDelete = user?.role === "admin";

  return (
    <>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Data Kegiatan</h1>
          {canEdit && (
            <Link href="/kegiatan/new" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm">
              Tambah Kegiatan
            </Link>
          )}
        </div>

        <div className="bg-white p-4 rounded border shadow-sm mb-6 flex flex-wrap gap-4">
          <div className="flex flex-col">
            <label className="text-sm mb-1">Cari Judul</label>
            <input
              type="text"
              className="border rounded px-3 py-1.5 text-sm"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <div className="flex flex-col">
            <label className="text-sm mb-1">Filter Jenis</label>
            <select
              className="border rounded px-3 py-1.5 text-sm"
              value={jenisFilter}
              onChange={(e) => { setJenisFilter(e.target.value); setPage(1); }}
            >
              <option value="">Semua Jenis</option>
              {jenisList.map(j => <option key={j.id} value={j.id}>{j.nama_jenis}</option>)}
            </select>
          </div>
          <div className="flex flex-col">
            <label className="text-sm mb-1">Filter Status</label>
            <select
              className="border rounded px-3 py-1.5 text-sm"
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            >
              <option value="">Semua Status</option>
              <option value="draft">Draft</option>
              <option value="berjalan">Berjalan</option>
              <option value="selesai">Selesai</option>
              <option value="dibatalkan">Dibatalkan</option>
            </select>
          </div>
        </div>

        {errorMsg && (
          <div className="bg-red-100 text-red-700 px-4 py-2 rounded mb-4 text-sm">{errorMsg}</div>
        )}

        <div className="bg-white border rounded shadow-sm overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-4 py-2 text-left">Poster</th>
                <th className="px-4 py-2 text-left">Judul</th>
                <th className="px-4 py-2 text-left">Jenis</th>
                <th className="px-4 py-2 text-left">Tanggal</th>
                <th className="px-4 py-2 text-left">Status</th>
                <th className="px-4 py-2 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="text-center py-4">Memuat data...</td></tr>
              ) : data.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-4">Tidak ada data</td></tr>
              ) : (
                data.map((k) => (
                  <tr key={k.id} className="border-b">
                    <td className="px-4 py-2">
                      {k.poster ? (
                        <img src={`${API_BASE}/uploads/${k.poster}`} alt="poster" className="w-12 h-12 object-cover border" />
                      ) : (
                        <div className="w-12 h-12 bg-gray-200 border flex items-center justify-center text-xs text-gray-500">No Img</div>
                      )}
                    </td>
                    <td className="px-4 py-2">{k.judul}</td>
                    <td className="px-4 py-2">{k.nama_jenis}</td>
                    <td className="px-4 py-2">{new Date(k.tanggal).toLocaleDateString("id-ID")}</td>
                    <td className="px-4 py-2 capitalize">{k.status}</td>
                    <td className="px-4 py-2 text-right">
                      <Link href={`/kegiatan/${k.id}/peserta`} className="text-green-600 hover:underline mr-3">Peserta</Link>
                      {canEdit && (
                        <Link href={`/kegiatan/${k.id}/edit`} className="text-blue-600 hover:underline mr-3">Edit</Link>
                      )}
                      {canDelete && (
                        <button onClick={() => handleDelete(k.id, k.judul)} className="text-red-600 hover:underline">Hapus</button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          <div className="p-3 border-t bg-gray-50 flex justify-between items-center text-sm">
            <span>Halaman {page} dari {totalPages || 1}</span>
            <div>
              <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="px-3 py-1 border rounded bg-white mr-2 disabled:opacity-50">Prev</button>
              <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} className="px-3 py-1 border rounded bg-white disabled:opacity-50">Next</button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
