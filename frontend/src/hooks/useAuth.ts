"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getStoredUser, clearToken } from "@/lib/api";

export interface StoredUser {
  id: number;
  nama: string;
  email: string;
  role: "admin" | "operator" | "viewer";
}

export function useAuth() {
  const router = useRouter();
  const [user, setUser] = useState<StoredUser | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const storedUser = getStoredUser<StoredUser>();
    if (!storedUser) {
      router.push("/login");
      return;
    }
    setUser(storedUser);
    setChecked(true);
  }, [router]);

  const logout = () => {
    clearToken();
    localStorage.removeItem("user");
    router.push("/login");
  };

  return { user, checked, logout };
}
