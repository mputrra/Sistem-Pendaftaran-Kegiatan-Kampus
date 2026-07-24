"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";

interface JenisKegiatan {
  id: number;
  nama_jenis: string;
}

interface KegiatanFormProps {
  kegiatanId?: number;
  initialData?: {
    judul: string;
    jenis_kegiatan_id: number;
    tanggal: string;
    lokasi: string | null;
    status: string;
    poster: string | null;
  };
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL?.replace("/api", "") || "http://localhost:3000";

export default function KegiatanForm({ kegiatanId, initialData }: KegiatanFormProps) {
  const router = useRouter();
  const isEdit = !!kegiatanId;

  const [jenisList, setJenisList] = useState<JenisKegiatan[]>([]);
  const [judul, setJudul] = useState(initialData?.judul || "");
  const [jenisId, setJenisId] = useState(initialData?.jenis_kegiatan_id?.toString() || "");
  const [tanggal, setTanggal] = useState(initialData?.tanggal?.slice(0, 10) || "");
  const [lokasi, setLokasi] = useState(initialData?.lokasi || "");
  const [status, setStatus] = useState(initialData?.status || "draft");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiFetch<JenisKegiatan[]>("/jenis-kegiatan")
      .then(setJenisList)
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const body = {
        judul,
        jenis_kegiatan_id: Number(jenisId),
        tanggal,
        lokasi: lokasi || null,
        status,
      };

      let targetId = kegiatanId;

      if (isEdit) {
        await apiFetch(`/kegiatan/${kegiatanId}`, { method: "PUT", body });
      } else {
        const created = await apiFetch<{ id: number }>("/kegiatan", { method: "POST", body });
        targetId = created.id;
      }

      if (file && targetId) {
        const formData = new FormData();
        formData.append("poster", file);
        await apiFetch(`/kegiatan/${targetId}/upload`, {
          method: "POST",
          body: formData,
          isFormData: true,
        });
      }

      router.push("/kegiatan");
    } catch (err: any) {
      setError(err.message || "Gagal menyimpan kegiatan");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">{isEdit ? "Edit Kegiatan" : "Tambah Kegiatan"}</h2>

      {error && <div className="bg-red-100 text-red-700 px-4 py-2 rounded mb-4 text-sm">{error}</div>}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Judul Kegiatan</label>
          <input
            value={judul}
            onChange={(e) => setJudul(e.target.value)}
            required
            className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium mb-1">Jenis Kegiatan</label>
            <select
              value={jenisId}
              onChange={(e) => setJenisId(e.target.value)}
              required
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
            >
              <option value="">-- Pilih jenis --</option>
              {jenisList.map((j) => (
                <option key={j.id} value={j.id}>{j.nama_jenis}</option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium mb-1">Tanggal</label>
            <input
              type="date"
              value={tanggal}
              onChange={(e) => setTanggal(e.target.value)}
              required
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div className="flex gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium mb-1">Lokasi</label>
            <input
              value={lokasi}
              onChange={(e) => setLokasi(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
            />
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium mb-1">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
            >
              <option value="draft">Draft</option>
              <option value="berjalan">Berjalan</option>
              <option value="selesai">Selesai</option>
              <option value="dibatalkan">Dibatalkan</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Poster (Gambar)</label>
          {isEdit && initialData?.poster && !file && (
            <img
              src={`${API_BASE}/uploads/${initialData.poster}`}
              alt="Poster"
              className="w-24 h-24 object-cover border mb-2"
            />
          )}
          <input
            type="file"
            accept=".jpg,.jpeg,.png,.webp"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="w-full text-sm"
          />
        </div>

        <div className="flex gap-2 mt-4">
          <button
            type="submit"
            disabled={saving}
            className="bg-blue-600 hover:bg-blue-700 text-white rounded px-4 py-2 text-sm font-semibold disabled:opacity-50"
          >
            {saving ? "Menyimpan..." : "Simpan"}
          </button>
          <button
            type="button"
            onClick={() => router.push("/kegiatan")}
            className="bg-gray-200 hover:bg-gray-300 text-gray-800 rounded px-4 py-2 text-sm font-semibold"
          >
            Batal
          </button>
        </div>
      </form>
    </div>
  );
}
