import { Incident } from "@/types/incident";

export function normalizeIncident(raw: any): Incident {
  return {
    id: raw._id, // 🔥 FIX 1

    title: raw.title,
    description: raw.description,

    location: raw.location,

    severity: raw.severity.toLowerCase(),
    source: raw.source.toLowerCase(),
    status: raw.status,

    confidence: Number(raw.confidence) || 0,

    reportedAt: new Date(raw.createdAt).toISOString(), // 🔥 FIX 2

    responderEta: raw.responderEta,
    aiExplanation: raw.aiExplanation,
    assignedResponders: raw.assignedResponders,

    timeline: raw.timeline?.map((e: any) => ({
      id: e._id, // 🔥 FIX 3
      type: e.type,
      description: e.description,
      timestamp: new Date(e.timestamp).toISOString(),
    })),
  };
}
