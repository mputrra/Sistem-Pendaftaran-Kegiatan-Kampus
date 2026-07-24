"use client";

import { useEffect, useState, useCallback } from "react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import Navbar from "@/components/Navbar";

interface UserData {
  id: number;
  nama: string;
  email: string;
  role: string;
}

export default function UsersPage() {
  const { user, checked } = useAuth();
  
  const [data, setData] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  
  const [editingId, setEditingId] = useState<number | null>(null);
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("viewer");
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);

  // State untuk menampilkan token reset password
  const [resetToken, setResetToken] = useState<string | null>(null);
  const [resetUserName, setResetUserName] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<UserData[]>("/users");
      setData(res);
    } catch (err: any) {
      setErrorMsg(err.message || "Gagal memuat data user");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (checked && user?.role === "admin") loadData();
  }, [checked, user, loadData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const body: any = { nama, email, role };
      if (password) body.password = password;

      if (editingId) {
        await apiFetch(`/users/${editingId}`, { method: "PUT", body });
      } else {
        if (!password) throw new Error("Password wajib untuk user baru");
        await apiFetch("/users", { method: "POST", body });
      }
      setNama("");
      setEmail("");
      setRole("viewer");
      setPassword("");
      setEditingId(null);
      loadData();
    } catch (err: any) {
      alert(err.message || "Gagal menyimpan data user");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (u: UserData) => {
    setEditingId(u.id);
    setNama(u.nama);
    setEmail(u.email);
    setRole(u.role);
    setPassword("");
  };

  const handleDelete = async (id: number, nama: string) => {
    if (!confirm(`Hapus user "${nama}"?`)) return;
    try {
      await apiFetch(`/users/${id}`, { method: "DELETE" });
      loadData();
    } catch (err: any) {
      alert(err.message || "Gagal menghapus user");
    }
  };

  const handleResetPassword = async (id: number, nama: string) => {
    if (!confirm(`Generate token reset password untuk user "${nama}"?`)) return;
    try {
      const res = await apiFetch<{ message: string; token: string; expiredAt: string }>(
        `/users/${id}/reset-password`,
        { method: "POST" }
      );
      setResetToken(res.token);
      setResetUserName(nama);
    } catch (err: any) {
      alert(err.message || "Gagal generate token reset password");
    }
  };

  if (!checked) return null;
  if (user?.role !== "admin") {
    return (
      <>
        <Navbar />
        <div className="p-8 text-center text-red-600">
          Akses ditolak. Halaman ini khusus Admin.
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold mb-6">Manajemen User</h1>

        {errorMsg && (
          <div className="bg-red-100 text-red-700 px-4 py-2 rounded mb-4 text-sm">
            {errorMsg}
          </div>
        )}

        {/* Modal Token Reset Password */}
        {resetToken && (
          <div className="bg-yellow-50 border border-yellow-300 rounded p-4 mb-6">
            <h3 className="font-semibold text-yellow-800 mb-2">Token Reset Password untuk &quot;{resetUserName}&quot;</h3>
            <p className="text-sm text-yellow-700 mb-2">Salin token di bawah ini dan berikan kepada user untuk reset password di halaman Reset Password:</p>
            <div className="bg-white border rounded px-3 py-2 font-mono text-sm break-all select-all">
              {resetToken}
            </div>
            <button
              onClick={() => { setResetToken(null); setResetUserName(""); }}
              className="mt-3 bg-yellow-600 hover:bg-yellow-700 text-white rounded px-3 py-1.5 text-sm font-medium"
            >
              Tutup
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-4 rounded border shadow-sm h-fit">
            <h2 className="text-lg font-semibold mb-4">{editingId ? "Edit User" : "Tambah User"}</h2>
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
                <label className="block text-sm font-medium mb-1">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                >
                  <option value="viewer">Viewer</option>
                  <option value="operator">Operator</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Password {editingId && <span className="text-xs font-normal text-gray-500">(Kosongkan jika tak diubah)</span>}</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required={!editingId}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="flex gap-2 mt-2">
                <button type="submit" disabled={saving} className="bg-blue-600 hover:bg-blue-700 text-white rounded px-3 py-1.5 text-sm font-medium disabled:opacity-50">
                  {saving ? "Menyimpan..." : "Simpan"}
                </button>
                {editingId && (
                  <button type="button" onClick={() => { setEditingId(null); setNama(""); setEmail(""); setRole("viewer"); setPassword(""); }} className="bg-gray-200 hover:bg-gray-300 rounded px-3 py-1.5 text-sm font-medium">
                    Batal
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="md:col-span-2">
            <div className="bg-white border rounded shadow-sm overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-4 py-2 text-left">ID</th>
                    <th className="px-4 py-2 text-left">Nama</th>
                    <th className="px-4 py-2 text-left">Email</th>
                    <th className="px-4 py-2 text-left">Role</th>
                    <th className="px-4 py-2 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {loading && (
                    <tr><td colSpan={5} className="text-center py-4">Memuat data...</td></tr>
                  )}
                  {!loading && data.length === 0 && (
                    <tr><td colSpan={5} className="text-center py-4">Tidak ada data</td></tr>
                  )}
                  {!loading && data.map((u) => (
                    <tr key={u.id} className="border-b">
                      <td className="px-4 py-2">{u.id}</td>
                      <td className="px-4 py-2">{u.nama}</td>
                      <td className="px-4 py-2">{u.email}</td>
                      <td className="px-4 py-2 capitalize">{u.role}</td>
                      <td className="px-4 py-2 text-right">
                        <button onClick={() => handleEdit(u)} className="text-blue-600 hover:underline mr-3">Edit</button>
                        <button onClick={() => handleResetPassword(u.id, u.nama)} className="text-yellow-600 hover:underline mr-3">Reset Password</button>
                        <button onClick={() => handleDelete(u.id, u.nama)} disabled={u.id === user?.id} className="text-red-600 hover:underline disabled:opacity-50">Hapus</button>
                      </td>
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
