import { apiFetch } from "./api";

export async function fetchSystemHealth() {
  return apiFetch("/telemetry/health");
}
