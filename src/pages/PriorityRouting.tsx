import { Navigation } from "lucide-react";
import { useEffect, useState } from "react";
import { Incident } from "@/types/incident";
import { SeverityBadge } from "@/components/incidents/SeverityBadge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  fetchIncidents,
  dispatchIncident,
} from "@/lib/incidents.api";
import { normalizeIncident } from "@/lib/normalizeIncident";
import { socket } from "@/lib/socket";

export default function PriorityRouting() {
  const [incidents, setIncidents] = useState<Incident[]>([]);

  /* -------------------- LOAD VERIFIED + DISPATCHED -------------------- */
  useEffect(() => {
    fetchIncidents().then((data) => {
      const filtered = data
        .map(normalizeIncident)
        .filter(
          (i) =>
            i.status === "VERIFIED" || i.status === "DISPATCHED"
        )
        .sort((a, b) => {
          const order = {
            critical: 0,
            high: 1,
            medium: 2,
            low: 3,
          };
          return order[a.severity] - order[b.severity];
        });

      setIncidents(filtered);
    });
  }, []);

  /* -------------------- REALTIME UPDATES -------------------- */
  useEffect(() => {
    function updateIncident(raw: any) {
      const updated = normalizeIncident(raw);

      setIncidents((prev) => {
        const others = prev.filter((i) => i.id !== updated.id);

        if (
          updated.status !== "VERIFIED" &&
          updated.status !== "DISPATCHED"
        ) {
          return others;
        }

        return [...others, updated].sort((a, b) => {
          const order = {
            critical: 0,
            high: 1,
            medium: 2,
            low: 3,
          };
          return order[a.severity] - order[b.severity];
        });
      });
    }

    socket.on("incident:status", updateIncident);
    socket.on("incident:timeline:add", updateIncident);

    return () => {
      socket.off("incident:status", updateIncident);
      socket.off("incident:timeline:add", updateIncident);
    };
  }, []);

  /* -------------------- ACTION -------------------- */
  async function handleDispatch(id: string) {
    try {
      await dispatchIncident(id);
    } catch (err) {
      console.error("Dispatch failed", err);
    }
  }

  return (
    <div className="h-[calc(100vh-3.5rem)] flex">
      {/* MAP PLACEHOLDER */}
      <div className="flex-1 relative bg-map-background">
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: `
              linear-gradient(to right, hsl(var(--map-grid)) 1px, transparent 1px),
              linear-gradient(to bottom, hsl(var(--map-grid)) 1px, transparent 1px)
            `,
            backgroundSize: "60px 60px",
          }}
        />

        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <Navigation className="h-16 w-16 text-primary/30 mx-auto mb-4" />
            <p className="text-muted-foreground">
              Routing & ETA calculated server-side
            </p>
          </div>
        </div>
      </div>

      {/* PRIORITY PANEL */}
      <div className="w-[380px] border-l bg-card flex flex-col">
        <div className="p-4 border-b">
          <h2 className="text-sm font-semibold">
            Priority Queue
          </h2>
        </div>

        <ScrollArea className="flex-1 p-4">
          <div className="space-y-3">
            {incidents.map((incident, idx) => (
              <div
                key={incident.id}
                className="p-3 border rounded-lg"
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs text-muted-foreground">
                    #{idx + 1}
                  </span>
                  <SeverityBadge severity={incident.severity} />
                </div>

                <p className="text-sm font-medium">
                  {incident.title}
                </p>

                <p className="text-xs text-muted-foreground mb-2 truncate">
                  {incident.location.address}
                </p>

                {incident.status === "DISPATCHED" ? (
                  <div className="text-xs text-secondary">
                    🚑 Dispatched · ETA{" "}
                    {incident.responderEta ?? "—"} min
                  </div>
                ) : (
                  <Button
                    size="sm"
                    className="mt-2 w-full"
                    onClick={() =>
                      handleDispatch(incident.id)
                    }
                  >
                    Dispatch Responders
                  </Button>
                )}
              </div>
            ))}

            {!incidents.length && (
              <p className="text-sm text-muted-foreground text-center">
                No incidents awaiting dispatch
              </p>
            )}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}
