// src/context/RoleContext.tsx
import { createContext, useContext } from "react";
import { useAuth } from "./AuthContext";
import { UserRole } from "@/types/incident";

const RoleContext = createContext<any>(null);

export function RoleProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();

  const value = {
    currentRole: user?.role as UserRole,
    userName: user?.email ?? "User",
    city: "San Francisco, CA",
  };

  return (
    <RoleContext.Provider value={value}>
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  return useContext(RoleContext);
}
