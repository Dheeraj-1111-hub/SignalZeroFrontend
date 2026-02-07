import { apiFetch } from "./api";

export async function fetchAnalytics() {
  return apiFetch("/analytics");
}
