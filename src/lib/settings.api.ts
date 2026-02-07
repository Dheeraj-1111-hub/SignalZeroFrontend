import { apiFetch } from "@/lib/api";

export function fetchSettings() {
  return apiFetch("/settings");
}

export function updateSettings(payload: any) {
  return apiFetch("/settings", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}
