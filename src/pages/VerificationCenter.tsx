import { useEffect, useState } from "react";
import {
  CheckCircle,
  XCircle,
  Eye,
  Brain,
} from "lucide-react";
import { Incident } from "@/types/incident";
import { SeverityBadge } from "@/components/incidents/SeverityBadge";
import { SourceBadge } from "@/components/incidents/SourceBadge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";
import { fetchIncidents } from "@/lib/incidents.api";
import {
  verifyIncident,
  rejectIncident,
} from "@/lib/verification.api";
import { normalizeIncident } from "@/lib/normalizeIncident";
import { socket } from "@/lib/socket";

export default function VerificationCenter() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [selectedIncident, setSelectedIncident] =
    useState<Incident | null>(null);

  /* -------------------- INITIAL LOAD -------------------- */
  useEffect(() => {
    fetchIncidents().then((data) => {
      const open = data
        .map(normalizeIncident)
        .filter((i) => i.status === "OPEN");

      setIncidents(open);
    });
  }, []);

  /* -------------------- REALTIME -------------------- */
  useEffect(() => {
    function handleNew(raw: any) {
      const incident = normalizeIncident(raw);
      if (incident.status !== "OPEN") return;

      setIncidents((prev) => [incident, ...prev]);
    }

    function handleStatus(raw: any) {
      setIncidents((prev) =>
        prev.filter((i) => i.id !== raw._id)
      );

      if (selectedIncident?.id === raw._id) {
        setSelectedIncident(null);
      }
    }

    socket.on("incident:new", handleNew);
    socket.on("incident:status", handleStatus);

    return () => {
      socket.off("incident:new", handleNew);
      socket.off("incident:status", handleStatus);
    };
  }, [selectedIncident]);

  /* -------------------- ACTIONS -------------------- */
  async function handleVerify(id: string) {
    await verifyIncident(id);
  }

  async function handleReject(id: string) {
    await rejectIncident(id);
  }

  return (
    <div className="h-[calc(100vh-3.5rem)] flex">
      {/* LIST */}
      <div className="flex-1 p-6">
        <h1 className="text-xl font-semibold mb-1">
          Verification Center
        </h1>
        <p className="text-sm text-muted-foreground mb-4">
          {incidents.length} incidents awaiting verification
        </p>

        <div className="bg-card rounded-lg border overflow-hidden">
          <div className="grid grid-cols-12 gap-4 px-4 py-3 bg-muted/50 text-xs uppercase">
            <div className="col-span-4">Incident</div>
            <div className="col-span-2">Source</div>
            <div className="col-span-2">Confidence</div>
            <div className="col-span-2">Time</div>
            <div className="col-span-2">Actions</div>
          </div>

          <ScrollArea className="h-[calc(100vh-18rem)]">
            {incidents.map((incident) => (
              <div
                key={incident.id}
                onClick={() => setSelectedIncident(incident)}
                className={cn(
                  "grid grid-cols-12 gap-4 px-4 py-4 border-b cursor-pointer hover:bg-muted/30",
                  selectedIncident?.id === incident.id &&
                    "bg-accent"
                )}
              >
                <div className="col-span-4">
                  <div className="flex gap-2 mb-1">
                    <SeverityBadge severity={incident.severity} />
                    <span className="font-medium truncate">
                      {incident.title}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground truncate">
                    {incident.location.address}
                  </p>
                </div>

                <div className="col-span-2 flex items-center">
                  <SourceBadge source={incident.source} />
                </div>

                <div className="col-span-2 flex items-center text-xs">
                  {incident.confidence}%
                </div>

                <div className="col-span-2 flex items-center text-xs">
                  {formatDistanceToNow(
                    new Date(incident.reportedAt),
                    { addSuffix: true }
                  )}
                </div>

                <div className="col-span-2 flex gap-1">
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleVerify(incident.id);
                    }}
                  >
                    <CheckCircle className="h-4 w-4 text-secondary" />
                  </Button>

                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleReject(incident.id);
                    }}
                  >
                    <XCircle className="h-4 w-4 text-critical" />
                  </Button>

                  <Button size="icon" variant="ghost">
                    <Eye className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </ScrollArea>
        </div>
      </div>

      {/* DETAIL PANE */}
      {selectedIncident && (
        <div className="w-[400px] border-l bg-card p-6">
          <h2 className="text-lg font-semibold mb-4">
            {selectedIncident.title}
          </h2>

          <p className="text-sm mb-4">
            {selectedIncident.description}
          </p>

          {selectedIncident.aiExplanation && (
            <div className="bg-primary/5 border rounded-lg p-4">
              <Brain className="h-4 w-4 text-primary mb-2" />
              <p className="text-sm">
                {selectedIncident.aiExplanation}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
