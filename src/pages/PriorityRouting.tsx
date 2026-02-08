import { Navigation, Timer } from "lucide-react";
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
  const [loading, setLoading] = useState(true);

  /* ================= LOAD VERIFIED + DISPATCHED ================= */
  useEffect(() => {
    fetchIncidents()
      .then((data) => {
        const filtered = data
          .map(normalizeIncident)
          .filter(
            (i) =>
              i.status === "VERIFIED" ||
              i.status === "DISPATCHED"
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
      })
      .finally(() => setLoading(false));
  }, []);

  /* ================= REALTIME ================= */
  useEffect(() => {
    function update(raw: any) {
      const updated = normalizeIncident(raw);

      setIncidents((prev) => {
        const others = prev.filter(
          (i) => i.id !== updated.id
        );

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

    socket.on("incident:status", update);
    socket.on("incident:timeline:add", update);

    return () => {
      socket.off("incident:status", update);
      socket.off("incident:timeline:add", update);
    };
  }, []);

  /* ================= ACTION ================= */
  async function handleDispatch(id: string) {
    try {
      await dispatchIncident(id);
    } catch (err) {
      console.error("Dispatch failed", err);
    }
  }

  return (
    <div className="h-[calc(100vh-3.5rem)] flex flex-col lg:flex-row bg-muted/40">
      {/* ================= MAP (CONTEXT) ================= */}
      <div className="relative flex-1 hidden lg:block">
        <div className="absolute inset-0 bg-gradient-to-br from-background to-muted" />

        {/* Grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.15]"
          style={{
            backgroundImage: `
              linear-gradient(to right, hsl(var(--border)) 1px, transparent 1px),
              linear-gradient(to bottom, hsl(var(--border)) 1px, transparent 1px)
            `,
            backgroundSize: "64px 64px",
          }}
        />

        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center max-w-sm">
            <Navigation className="h-16 w-16 text-primary/40 mx-auto mb-4" />
            <h2 className="text-lg font-semibold mb-1">
              Smart Routing Active
            </h2>
            <p className="text-sm text-muted-foreground">
              Optimal routes and ETAs are calculated
              automatically based on severity, traffic,
              and responder availability.
            </p>
          </div>
        </div>
      </div>

      {/* ================= PRIORITY QUEUE ================= */}
      <div
        className={cn(
          "w-full lg:w-[420px]",
          "bg-card border-l border-border",
          "flex flex-col"
        )}
      >
        {/* Header */}
        <div className="p-4 border-b">
          <h2 className="text-sm font-semibold">
            Priority Dispatch Queue
          </h2>
          <p className="text-xs text-muted-foreground">
            Ordered by severity and urgency
          </p>
        </div>

        {/* Content */}
        <ScrollArea className="flex-1 p-4">
          {loading ? (
            <p className="text-sm text-muted-foreground text-center">
              Loading priority queue…
            </p>
          ) : incidents.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center">
              No incidents awaiting dispatch
            </p>
          ) : (
            <div className="space-y-3">
              {incidents.map((incident, idx) => (
                <div
                  key={incident.id}
                  className={cn(
                    "rounded-xl border p-4",
                    "bg-background",
                    "transition hover:shadow-sm"
                  )}
                >
                  {/* Header */}
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        #{idx + 1}
                      </span>
                      <SeverityBadge
                        severity={incident.severity}
                      />
                    </div>

                    {incident.status === "DISPATCHED" && (
                      <span className="text-xs text-secondary flex items-center gap-1">
                        <Timer className="h-3 w-3" />
                        ETA {incident.responderEta ?? "—"}m
                      </span>
                    )}
                  </div>

                  {/* Body */}
                  <p className="text-sm font-medium leading-snug mb-1">
                    {incident.title}
                  </p>

                  <p className="text-xs text-muted-foreground truncate mb-3">
                    {incident.location.address}
                  </p>

                  {/* Action */}
                  {incident.status === "DISPATCHED" ? (
                    <div className="text-xs text-secondary">
                      Responders en route
                    </div>
                  ) : (
                    <Button
                      size="sm"
                      className="w-full"
                      onClick={() =>
                        handleDispatch(incident.id)
                      }
                    >
                      Dispatch Responders
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </div>
    </div>
  );
}
