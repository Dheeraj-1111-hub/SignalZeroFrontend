import { useEffect, useState } from "react";
import { Incident } from "@/types/incident";
import { IncidentMap } from "@/components/map/IncidentMap";
import { IncidentFeed } from "@/components/incidents/IncidentFeed";
import { IncidentDrawer } from "@/components/incidents/IncidentDrawer";
import { fetchIncidents } from "@/lib/incidents.api";
import { normalizeIncident } from "@/lib/normalizeIncident";
import { socket } from "@/lib/socket";

export default function LiveIncidents() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [selectedIncidentId, setSelectedIncidentId] = useState<string | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /* ---------- INITIAL LOAD ---------- */
  useEffect(() => {
  fetchIncidents()
    .then((data) =>
      setIncidents(
        data.map(normalizeIncident).filter(i => i.status !== "RESOLVED")
      )
    )
    .catch((err) => {
      if (err.message.includes("401")) {
        setError("Session expired. Please login again.");
      } else {
        setError("Failed to load live incidents");
      }
    })
    .finally(() => setLoading(false));
}, []);


  /* ---------- REALTIME EVENTS ---------- */
  useEffect(() => {
    function upsert(raw: any) {
      const updated = normalizeIncident(raw);
      setIncidents((prev) =>
        prev.some((i) => i.id === updated.id)
          ? prev.map((i) => (i.id === updated.id ? updated : i))
          : [updated, ...prev]
      );
    }

    socket.on("incident:new", upsert);
    socket.on("incident:status", upsert);
    socket.on("incident:timeline:add", upsert);

    return () => {
      socket.off("incident:new", upsert);
      socket.off("incident:status", upsert);
      socket.off("incident:timeline:add", upsert);
    };
  }, []);

  if (loading) {
    return (
      <div className="h-[calc(100vh-3.5rem)] flex items-center justify-center text-muted-foreground">
        Loading live incidents…
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-[calc(100vh-3.5rem)] flex items-center justify-center text-red-500">
        {error}
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-3.5rem)] flex">
      <div className="flex-1 relative">
        <IncidentMap
          incidents={incidents}
          selectedIncidentId={selectedIncidentId}
          onSelectIncident={(i) => setSelectedIncidentId(i.id)}
        />
      </div>

      <div className="w-[380px] flex-shrink-0 border-l">
        <IncidentFeed
          incidents={incidents}
          selectedIncidentId={selectedIncidentId}
          onSelectIncident={(i) => setSelectedIncidentId(i.id)}
        />
      </div>

      <IncidentDrawer
        incidentId={selectedIncidentId}
        onClose={() => setSelectedIncidentId(null)}
      />
    </div>
  );
}
