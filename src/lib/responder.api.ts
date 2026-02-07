import { apiFetch } from "@/lib/api";

export function fetchAvailableResponders() {
  return apiFetch("/responders/available");
}
