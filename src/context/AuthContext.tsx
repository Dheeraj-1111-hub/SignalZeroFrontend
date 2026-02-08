// src/context/AuthContext.tsx
import { createContext, useContext, useEffect, useState } from "react";
import * as auth from "@/lib/auth.api";
import { apiFetch, setAccessToken } from "@/lib/api";

export interface User {
  id: string;
  email: string;
  role: "CITIZEN" | "OPERATOR" | "ADMIN";
  name?: string;
  city?: string;
}

interface RegisterPayload {
  email: string;
  password: string;
  city: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<User>;
  register: (payload: RegisterPayload) => Promise<User>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  /* ================= SESSION REHYDRATION ================= */
  useEffect(() => {
    let mounted = true;

    async function init() {
      try {
        const res = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/api/auth/refresh`,
          {
            method: "POST",
            credentials: "include",
          }
        );

        if (!res.ok) throw new Error("Refresh failed");

        const { accessToken } = await res.json();
        setAccessToken(accessToken);

        const me = await apiFetch<User>("/auth/me");
        if (mounted) setUser(me);
      } catch {
        setAccessToken(null);
        if (mounted) setUser(null);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    init();
    return () => {
      mounted = false;
    };
  }, []);

  /* ================= LOGIN ================= */
  async function login(email: string, password: string) {
    const user = await auth.login(email, password);
    setUser(user);
    return user;
  }

  /* ================= REGISTER ================= */
  async function register(payload: RegisterPayload) {
    const user = await auth.register(payload);
    setUser(user);
    return user;
  }

  /* ================= LOGOUT ================= */
  async function logout() {
    await auth.logout();
    setAccessToken(null);
    setUser(null);
  }

  if (loading) return null;

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
