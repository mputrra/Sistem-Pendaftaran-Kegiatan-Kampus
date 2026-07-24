"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";

export default function Navbar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  if (!user) return null;

  return (
    <nav className="bg-blue-600 text-white shadow-md mb-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link href="/dashboard" className="text-xl font-bold">
              SIKegiatan
            </Link>
            <div className="hidden md:flex ml-10 space-x-4">
              <Link href="/dashboard" className={`px-3 py-2 rounded-md text-sm font-medium ${pathname === "/dashboard" ? "bg-blue-800" : "hover:bg-blue-500"}`}>
                Dashboard
              </Link>
              <Link href="/kegiatan" className={`px-3 py-2 rounded-md text-sm font-medium ${pathname.startsWith("/kegiatan") ? "bg-blue-800" : "hover:bg-blue-500"}`}>
                Kegiatan
              </Link>
              <Link href="/jenis-kegiatan" className={`px-3 py-2 rounded-md text-sm font-medium ${pathname.startsWith("/jenis-kegiatan") ? "bg-blue-800" : "hover:bg-blue-500"}`}>
                Jenis Kegiatan
              </Link>
              {user.role === "admin" && (
                <Link href="/users" className={`px-3 py-2 rounded-md text-sm font-medium ${pathname.startsWith("/users") ? "bg-blue-800" : "hover:bg-blue-500"}`}>
                  Manajemen User
                </Link>
              )}
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm hidden sm:block">Hi, {user.nama} ({user.role})</span>
            <button onClick={logout} className="bg-red-500 hover:bg-red-600 px-3 py-1.5 rounded text-sm font-medium transition-colors">
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
