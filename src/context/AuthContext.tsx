// src/context/AuthContext.tsx
import { createContext, useContext, useEffect, useState } from "react";
import * as auth from "@/lib/auth.api";
import { apiFetch, setAccessToken } from "@/lib/api";

interface User {
  id: string;
  email: string;
  role: "CITIZEN" | "OPERATOR" | "ADMIN";
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  /**
   * 🔁 REHYDRATE SESSION ON PAGE REFRESH
   */
  useEffect(() => {
    let mounted = true;

    async function init() {
      try {
        // 1️⃣ Ask backend to refresh token using httpOnly cookie
        const refreshRes = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/auth/refresh`,
          {
            method: "POST",
            credentials: "include",
          }
        );

        if (!refreshRes.ok) throw new Error("Refresh failed");

        // 2️⃣ Store access token in memory
        const { accessToken } = await refreshRes.json();
        setAccessToken(accessToken);

        // 3️⃣ Fetch current user (now WITH Authorization header)
        const me = await apiFetch<User>("/auth/me");

        if (mounted) {
          setUser(me);
        }
      } catch (err) {
        console.warn("Auth rehydration failed");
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

  /**
   * 🔐 LOGIN
   */
  async function login(email: string, password: string) {
    const user = await auth.login(email, password);
    setUser(user);
    return user;
  }

  /**
   * 🚪 LOGOUT
   */
  async function logout() {
    await auth.logout();
    setAccessToken(null);
    setUser(null);
  }

  // ⏳ Prevent rendering until auth check finishes
  if (loading) return null;

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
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
