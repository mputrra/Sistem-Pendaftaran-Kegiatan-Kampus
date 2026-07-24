"use client";

import KegiatanForm from "@/components/KegiatanForm";
import Navbar from "@/components/Navbar";
import Link from "next/link";

export default function NewKegiatanPage() {
  return (
    <>
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Link href="/kegiatan" className="text-blue-600 hover:underline mb-4 inline-block">&larr; Kembali</Link>
        <div className="bg-white p-6 rounded border shadow-sm">
          <KegiatanForm />
        </div>
      </div>
    </>
  );
}
