"use client";

import { useEffect, useState, useCallback } from "react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import Navbar from "@/components/Navbar";

interface JenisKegiatan {
  id: number;
  nama_jenis: string;
}

export default function JenisKegiatanPage() {
  const { user, checked } = useAuth();
  
  const [data, setData] = useState<JenisKegiatan[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  
  const [editingId, setEditingId] = useState<number | null>(null);
  const [namaJenis, setNamaJenis] = useState("");
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<JenisKegiatan[]>("/jenis-kegiatan");
      setData(res);
    } catch (err: any) {
      setErrorMsg(err.message || "Gagal memuat data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (checked) loadData();
  }, [checked, loadData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await apiFetch(`/jenis-kegiatan/${editingId}`, {
          method: "PUT",
          body: { nama_jenis: namaJenis },
        });
      } else {
        await apiFetch("/jenis-kegiatan", {
          method: "POST",
          body: { nama_jenis: namaJenis },
        });
      }
      setNamaJenis("");
      setEditingId(null);
      loadData();
    } catch (err: any) {
      alert(err.message || "Gagal menyimpan");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (j: JenisKegiatan) => {
    setEditingId(j.id);
    setNamaJenis(j.nama_jenis);
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Hapus jenis kegiatan "${name}"?`)) return;
    try {
      await apiFetch(`/jenis-kegiatan/${id}`, { method: "DELETE" });
      loadData();
    } catch (err: any) {
      alert(err.message || "Gagal menghapus");
    }
  };

  if (!checked) return null;

  const canEdit = user?.role === "admin" || user?.role === "operator";
  const canDelete = user?.role === "admin";

  return (
    <>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold mb-6">Jenis Kegiatan</h1>

        {errorMsg && (
          <div className="bg-red-100 text-red-700 px-4 py-2 rounded mb-4 text-sm">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {canEdit && (
            <div className="bg-white p-4 rounded border shadow-sm h-fit">
              <h2 className="text-lg font-semibold mb-4">{editingId ? "Edit Jenis" : "Tambah Jenis"}</h2>
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Nama Jenis</label>
                  <input
                    value={namaJenis}
                    onChange={(e) => setNamaJenis(e.target.value)}
                    required
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                    placeholder="Contoh: Seminar"
                  />
                </div>
                <div className="flex gap-2">
                  <button type="submit" disabled={saving} className="bg-blue-600 hover:bg-blue-700 text-white rounded px-3 py-1.5 text-sm font-medium disabled:opacity-50">
                    {saving ? "Menyimpan..." : "Simpan"}
                  </button>
                  {editingId && (
                    <button type="button" onClick={() => { setEditingId(null); setNamaJenis(""); }} className="bg-gray-200 hover:bg-gray-300 rounded px-3 py-1.5 text-sm font-medium">
                      Batal
                    </button>
                  )}
                </div>
              </form>
            </div>
          )}

          <div className="md:col-span-2">
            <div className="bg-white border rounded shadow-sm overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-4 py-2 text-left">ID</th>
                    <th className="px-4 py-2 text-left">Nama Jenis</th>
                    {canEdit && <th className="px-4 py-2 text-right">Aksi</th>}
                  </tr>
                </thead>
                <tbody>
                  {loading && (
                    <tr><td colSpan={3} className="text-center py-4">Memuat data...</td></tr>
                  )}
                  {!loading && data.length === 0 && (
                    <tr><td colSpan={3} className="text-center py-4">Tidak ada data</td></tr>
                  )}
                  {!loading && data.map((j) => (
                    <tr key={j.id} className="border-b">
                      <td className="px-4 py-2">{j.id}</td>
                      <td className="px-4 py-2">{j.nama_jenis}</td>
                      {canEdit && (
                        <td className="px-4 py-2 text-right">
                          <button onClick={() => handleEdit(j)} className="text-blue-600 hover:underline mr-3">Edit</button>
                          {canDelete && (
                            <button onClick={() => handleDelete(j.id, j.nama_jenis)} className="text-red-600 hover:underline">Hapus</button>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
