// src/lib/auth.api.ts
import { apiFetch, setAccessToken } from "./api";

export async function login(email: string, password: string) {
  const res = await fetch(
    `${import.meta.env.VITE_API_BASE_URL}/auth/login`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email, password }),
    }
  );

  if (!res.ok) {
    const err = await res.text();
    throw new Error(err);
  }

  const data = await res.json();

  // 🔥 THIS WAS MISSING
  setAccessToken(data.accessToken);

  return data.user;
}

export async function logout() {
  await fetch(`${import.meta.env.VITE_API_BASE_URL}/auth/logout`, {
    method: "POST",
    credentials: "include",
  });

  setAccessToken(null);
}
