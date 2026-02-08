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
  const [selected, setSelected] = useState<Incident | null>(null);

  /* ================= LOAD ================= */
  useEffect(() => {
    fetchIncidents().then((data) => {
      setIncidents(
        data
          .map(normalizeIncident)
          .filter((i) => i.status === "OPEN")
      );
    });
  }, []);

  /* ================= REALTIME ================= */
  useEffect(() => {
    function onNew(raw: any) {
      const i = normalizeIncident(raw);
      if (i.status === "OPEN") {
        setIncidents((prev) => [i, ...prev]);
      }
    }

    function onStatus(raw: any) {
      setIncidents((prev) =>
        prev.filter((i) => i.id !== raw._id)
      );
      if (selected?.id === raw._id) {
        setSelected(null);
      }
    }

    socket.on("incident:new", onNew);
    socket.on("incident:status", onStatus);

    return () => {
      socket.off("incident:new", onNew);
      socket.off("incident:status", onStatus);
    };
  }, [selected]);

  /* ================= ACTIONS ================= */
  async function verify(id: string) {
    await verifyIncident(id);
  }

  async function reject(id: string) {
    await rejectIncident(id);
  }

  return (
    <div className="h-[calc(100vh-3.5rem)] flex bg-muted/40">
      {/* ================= LIST ================= */}
      <div className="flex-1 p-4 lg:p-6">
        <div className="mb-4">
          <h1 className="text-xl font-semibold">
            Verification Center
          </h1>
          <p className="text-sm text-muted-foreground">
            {incidents.length} incidents awaiting review
          </p>
        </div>

        <div className="bg-card border rounded-xl overflow-hidden">
          {/* Header (desktop only) */}
          <div className="hidden lg:grid grid-cols-12 px-4 py-3 text-xs uppercase bg-muted/50 border-b">
            <div className="col-span-4">Incident</div>
            <div className="col-span-2">Source</div>
            <div className="col-span-2">AI Conf.</div>
            <div className="col-span-2">Reported</div>
            <div className="col-span-2 text-right">Actions</div>
          </div>

          <ScrollArea className="h-[calc(100vh-14rem)]">
            {incidents.map((i) => (
              <div
                key={i.id}
                onClick={() => setSelected(i)}
                className={cn(
                  "px-4 py-4 border-b transition cursor-pointer",
                  "hover:bg-muted/40",
                  selected?.id === i.id && "bg-accent"
                )}
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
                  {/* INCIDENT */}
                  <div className="lg:col-span-4">
                    <div className="flex gap-2 items-center mb-1">
                      <SeverityBadge severity={i.severity} />
                      <span className="text-sm font-medium truncate">
                        {i.title}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground truncate">
                      {i.location.address}
                    </p>
                  </div>

                  {/* SOURCE */}
                  <div className="lg:col-span-2">
                    <SourceBadge source={i.source} />
                  </div>

                  {/* CONFIDENCE */}
                  <div className="lg:col-span-2 text-xs">
                    {i.confidence}%
                  </div>

                  {/* TIME */}
                  <div className="lg:col-span-2 text-xs text-muted-foreground">
                    {formatDistanceToNow(
                      new Date(i.reportedAt),
                      { addSuffix: true }
                    )}
                  </div>

                  {/* ACTIONS */}
                  <div className="lg:col-span-2 flex gap-1 justify-start lg:justify-end">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation();
                        verify(i.id);
                      }}
                    >
                      <CheckCircle className="h-4 w-4 text-secondary" />
                    </Button>

                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation();
                        reject(i.id);
                      }}
                    >
                      <XCircle className="h-4 w-4 text-critical" />
                    </Button>

                    <Button size="icon" variant="ghost">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}

            {!incidents.length && (
              <p className="p-8 text-center text-sm text-muted-foreground">
                No incidents awaiting verification
              </p>
            )}
          </ScrollArea>
        </div>
      </div>

      {/* ================= DETAIL ================= */}
      {selected && (
        <aside className="hidden lg:flex w-[420px] border-l bg-card p-6 flex-col">
          <h2 className="text-lg font-semibold mb-2">
            {selected.title}
          </h2>

          <p className="text-sm text-muted-foreground mb-4">
            {selected.description || "No description provided."}
          </p>

          {selected.aiExplanation && (
            <div className="mt-auto bg-primary/5 border rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <Brain className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">
                  AI Assessment
                </span>
              </div>
              <p className="text-sm text-muted-foreground">
                {selected.aiExplanation}
              </p>
            </div>
          )}
        </aside>
      )}
    </div>
  );
}
