import { apiFetch } from "@/lib/api";
import { Incident } from "@/types/incident";

export function fetchIncidents(): Promise<Incident[]> {
  return apiFetch("/incidents");
}

export function fetchIncidentById(id: string): Promise<Incident> {
  return apiFetch(`/incidents/${id}`);
}

export function createIncident(payload: any) {
  return apiFetch("/incidents", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateIncidentStatus(id: string, status: string) {
  return apiFetch(`/incidents/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export function addIncidentTimeline(
  id: string,
  description: string,
  type = "note"
) {
  return apiFetch(`/incidents/${id}/timeline`, {
    method: "POST",
    body: JSON.stringify({ description, type }),
  });
}

export function dispatchIncident(id: string) {
  return apiFetch(`/dispatch/${id}`, {
    method: "POST",
  });
}


export function assignResponder(incidentId: string, responderId: string) {
  return apiFetch(`/incidents/${incidentId}/assign`, {
    method: "POST",
    body: JSON.stringify({ responderId }),
  });
}
