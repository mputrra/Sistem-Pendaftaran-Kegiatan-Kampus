"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import Navbar from "@/components/Navbar";

interface Peserta {
  id: number;
  kegiatan_id: number;
  nama: string;
  email: string | null;
  no_hp: string | null;
  judul_kegiatan: string;
}

export default function PesertaPage() {
  const { user, checked } = useAuth();
  const params = useParams();
  const kegiatanId = Number(params.id);

  const [data, setData] = useState<Peserta[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [kegiatanJudul, setKegiatanJudul] = useState("");

  const [editingId, setEditingId] = useState<number | null>(null);
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [noHp, setNoHp] = useState("");
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<Peserta[]>(`/peserta?kegiatan_id=${kegiatanId}`);
      setData(res);
      if (res.length > 0) {
        setKegiatanJudul(res[0].judul_kegiatan);
      } else {
        const k = await apiFetch<any>(`/kegiatan/${kegiatanId}`);
        setKegiatanJudul(k.judul);
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Gagal memuat data peserta");
    } finally {
      setLoading(false);
    }
  }, [kegiatanId]);

  useEffect(() => {
    if (checked) loadData();
  }, [checked, loadData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const body = { nama, email: email || null, no_hp: noHp || null, kegiatan_id: kegiatanId };
      if (editingId) {
        await apiFetch(`/peserta/${editingId}`, { method: "PUT", body });
      } else {
        await apiFetch("/peserta", { method: "POST", body });
      }
      setNama("");
      setEmail("");
      setNoHp("");
      setEditingId(null);
      loadData();
    } catch (err: any) {
      alert(err.message || "Gagal menyimpan data peserta");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (p: Peserta) => {
    setEditingId(p.id);
    setNama(p.nama);
    setEmail(p.email || "");
    setNoHp(p.no_hp || "");
  };

  const handleDelete = async (id: number, nama: string) => {
    if (!confirm(`Hapus peserta "${nama}"?`)) return;
    try {
      await apiFetch(`/peserta/${id}`, { method: "DELETE" });
      loadData();
    } catch (err: any) {
      alert(err.message || "Gagal menghapus peserta");
    }
  };

  if (!checked) return null;

  const canEdit = user?.role === "admin" || user?.role === "operator";
  const canDelete = user?.role === "admin";

  return (
    <>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href="/kegiatan" className="text-blue-600 hover:underline mb-4 inline-block">&larr; Kembali ke Kegiatan</Link>
        <h1 className="text-2xl font-bold mb-1">Daftar Peserta</h1>
        <p className="mb-6 text-gray-600">Kegiatan: <strong>{kegiatanJudul || "Memuat..."}</strong></p>

        {errorMsg && (
          <div className="bg-red-100 text-red-700 px-4 py-2 rounded mb-4 text-sm">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {canEdit && (
            <div className="bg-white p-4 rounded border shadow-sm h-fit">
              <h2 className="text-lg font-semibold mb-4">{editingId ? "Edit Peserta" : "Tambah Peserta"}</h2>
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Nama Lengkap</label>
                  <input
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    required
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Email (Opsional)</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">No. HP (Opsional)</label>
                  <input
                    value={noHp}
                    onChange={(e) => setNoHp(e.target.value)}
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div className="flex gap-2">
                  <button type="submit" disabled={saving} className="bg-blue-600 hover:bg-blue-700 text-white rounded px-3 py-1.5 text-sm font-medium disabled:opacity-50">
                    {saving ? "Menyimpan..." : "Simpan"}
                  </button>
                  {editingId && (
                    <button type="button" onClick={() => { setEditingId(null); setNama(""); setEmail(""); setNoHp(""); }} className="bg-gray-200 hover:bg-gray-300 rounded px-3 py-1.5 text-sm font-medium">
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
                    <th className="px-4 py-2 text-left">Nama</th>
                    <th className="px-4 py-2 text-left">Email</th>
                    <th className="px-4 py-2 text-left">No. HP</th>
                    {canEdit && <th className="px-4 py-2 text-right">Aksi</th>}
                  </tr>
                </thead>
                <tbody>
                  {loading && (
                    <tr><td colSpan={5} className="text-center py-4">Memuat data...</td></tr>
                  )}
                  {!loading && data.length === 0 && (
                    <tr><td colSpan={5} className="text-center py-4">Belum ada peserta</td></tr>
                  )}
                  {!loading && data.map((p) => (
                    <tr key={p.id} className="border-b">
                      <td className="px-4 py-2">{p.id}</td>
                      <td className="px-4 py-2">{p.nama}</td>
                      <td className="px-4 py-2">{p.email || "-"}</td>
                      <td className="px-4 py-2">{p.no_hp || "-"}</td>
                      {canEdit && (
                        <td className="px-4 py-2 text-right">
                          <button onClick={() => handleEdit(p)} className="text-blue-600 hover:underline mr-3">Edit</button>
                          {canDelete && (
                            <button onClick={() => handleDelete(p.id, p.nama)} className="text-red-600 hover:underline">Hapus</button>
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
