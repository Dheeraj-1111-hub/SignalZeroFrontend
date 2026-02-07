// src/lib/verification.api.ts
import { apiFetch } from "./api";

export function verifyIncident(id: string) {
  return apiFetch(`/verification/${id}/verify`, { method: "POST" });
}

export function rejectIncident(id: string) {
  return apiFetch(`/verification/${id}/reject`, { method: "POST" });
}
