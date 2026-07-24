"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import KegiatanForm from "@/components/KegiatanForm";
import Navbar from "@/components/Navbar";
import Link from "next/link";

interface KegiatanDetail {
  id: number;
  judul: string;
  jenis_kegiatan_id: number;
  tanggal: string;
  lokasi: string | null;
  status: string;
  poster: string | null;
}

export default function EditKegiatanPage() {
  const params = useParams();
  const id = Number(params.id);

  const [data, setData] = useState<KegiatanDetail | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<KegiatanDetail>(`/kegiatan/${id}`)
      .then(setData)
      .catch((err) => setError(err.message || "Gagal memuat data"));
  }, [id]);

  if (error) {
    return (
      <>
        <Navbar />
        <div className="p-8 text-center text-red-600">{error}</div>
      </>
    );
  }

  if (!data) {
    return (
      <>
        <Navbar />
        <div className="p-8 text-center">Memuat...</div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Link href="/kegiatan" className="text-blue-600 hover:underline mb-4 inline-block">&larr; Kembali</Link>
        <div className="bg-white p-6 rounded border shadow-sm">
          <KegiatanForm kegiatanId={id} initialData={data} />
        </div>
      </div>
    </>
  );
}
