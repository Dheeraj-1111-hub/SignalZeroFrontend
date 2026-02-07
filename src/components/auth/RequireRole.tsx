// src/components/auth/RequireRole.tsx
import { Navigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

interface RequireRoleProps {
  roles: string[];
  children: JSX.Element;
}

export function RequireRole({ roles, children }: RequireRoleProps) {
  const auth = useAuth();

  // auth not ready yet
  if (!auth || !auth.user) return null;

  const { role } = auth.user;

  // 🚫 role not allowed
  if (!roles.includes(role)) {
    return <Navigate to="/" replace />;
  }

  // ✅ allowed
  return children;
}
