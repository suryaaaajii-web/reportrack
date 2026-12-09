"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { useToast } from "./ToastProvider";

export interface ClientUser {
  id: string;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
}

interface AuthContextValue {
  user: ClientUser | null;
  setUser: (user: ClientUser | null) => void;
  refreshUser: () => Promise<ClientUser | null>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function getUserKey(u: ClientUser | null): string | null {
  return u ? `${u.id}:${u.role}:${u.name}:${u.email}` : null;
}

export function AuthProvider({
  initialUser,
  children,
}: {
  initialUser: ClientUser | null;
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<ClientUser | null>(initialUser);
  const [prevInitialKey, setPrevInitialKey] = useState<string | null>(() =>
    getUserKey(initialUser)
  );
  const router = useRouter();
  const { showToast } = useToast();

  const currentInitialKey = getUserKey(initialUser);
  if (currentInitialKey !== prevInitialKey) {
    setPrevInitialKey(currentInitialKey);
    setUser(initialUser);
  }

  const refreshUser = useCallback(async (): Promise<ClientUser | null> => {
    try {
      const res = await fetch("/api/auth/me", {
        cache: "no-store",
        credentials: "include",
      });
      if (!res.ok) return null;
      const data = await res.json();
      setUser(data.user ?? null);
      return data.user ?? null;
    } catch {
      return null;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
        cache: "no-store",
      });
      setUser(null);
      showToast("Anda berhasil keluar dari akun.", "info");
      router.push("/");
      router.refresh();
    } catch {
      showToast("Gagal keluar dari akun.", "error");
    }
  }, [router, showToast]);

  return (
    <AuthContext.Provider value={{ user, setUser, refreshUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
