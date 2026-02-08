import { apiFetch, setAccessToken } from "./api";

/* =====================================================
   🔐 LOGIN
   ===================================================== */
export async function login(email: string, password: string) {
  const res = await fetch(
    `${import.meta.env.VITE_API_BASE_URL}/api/auth/login`,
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

  // ✅ Store access token in memory
  setAccessToken(data.accessToken);

  return data.user;
}

/* =====================================================
   🚪 LOGOUT
   ===================================================== */
export async function logout() {
  await fetch(
    `${import.meta.env.VITE_API_BASE_URL}/api/auth/logout`,
    {
      method: "POST",
      credentials: "include",
    }
  );

  setAccessToken(null);
}

/* =====================================================
   📝 REGISTER
   ===================================================== */
export function register(payload: any) {
  return apiFetch("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
