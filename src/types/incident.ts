export interface Incident {
  id: string;                    // mapped from _id
  title: string;
  description?: string;

  location: {
    lat: number;
    lng: number;
    address?: string;
  };

  severity: "critical" | "high" | "medium" | "low";
  source: "citizen" | "sensor" | "social" | "camera";
  status: "OPEN" | "VERIFIED" | "DISPATCHED" | "RESOLVED";

  confidence: number;

  reportedAt: string;            // ISO string, from createdAt

  responderEta?: number;
  aiExplanation?: string;

  assignedResponders?: string[];

  timeline?: {
    id: string;                  // mapped from _id
    type: string;
    description: string;
    timestamp: string;           // ISO string
  }[];
}
