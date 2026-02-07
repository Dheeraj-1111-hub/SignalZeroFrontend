import {
  X,
  MapPin,
  Clock,
  Brain,
  AlertTriangle,
  Radio,
  CheckCircle,
} from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { Incident } from "@/types/incident";
import { SeverityBadge } from "./SeverityBadge";
import { SourceBadge } from "./SourceBadge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  fetchIncidentById,
  updateIncidentStatus,
  addIncidentTimeline,
} from "@/lib/incidents.api";
import { normalizeIncident } from "@/lib/normalizeIncident";
import { socket } from "@/lib/socket";
import { cn } from "@/lib/utils";

interface IncidentDrawerProps {
  incidentId: string | null;
  onClose: () => void;
}

const timelineIcons: Record<string, any> = {
  reported: AlertTriangle,
  verified: CheckCircle,
  dispatched: Radio,
  resolved: CheckCircle,
  note: Clock,
};

export function IncidentDrawer({ incidentId, onClose }: IncidentDrawerProps) {
  const [incident, setIncident] = useState<Incident | null>(null);
  const [loading, setLoading] = useState(false);

  /* ---------- SOURCE OF TRUTH ---------- */
  useEffect(() => {
    if (!incidentId) return;

    setLoading(true);
    fetchIncidentById(incidentId)
      .then((data) => setIncident(normalizeIncident(data)))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [incidentId]);

  /* ---------- REALTIME ---------- */
  useEffect(() => {
    if (!incidentId) return;

    function refresh(raw: any) {
      if (raw._id !== incidentId) return;
      setIncident(normalizeIncident(raw));
    }

    socket.on("incident:status", refresh);
    socket.on("incident:timeline:add", refresh);

    return () => {
      socket.off("incident:status", refresh);
      socket.off("incident:timeline:add", refresh);
    };
  }, [incidentId]);

  async function handleStatusUpdate(status: "DISPATCHED" | "RESOLVED") {
    if (!incidentId) return;
    await updateIncidentStatus(incidentId, status);
  }

  async function handleAddNote() {
    if (!incidentId) return;
    const note = prompt("Add operator note");
    if (!note) return;
    await addIncidentTimeline(incidentId, note, "note");
  }

  if (!incidentId) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", damping: 30, stiffness: 300 }}
        className="fixed right-0 top-14 bottom-0 w-[420px] bg-card border-l border-border shadow-xl z-50 flex flex-col"
      >
        {loading || !incident ? (
          <div className="flex-1 flex items-center justify-center text-muted-foreground">
            Loading incident…
          </div>
        ) : (
          <>
            {/* HEADER */}
            <div className="p-4 border-b border-border">
              <div className="flex justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <SeverityBadge severity={incident.severity} />
                    <SourceBadge source={incident.source} />
                  </div>
                  <h2 className="text-lg font-semibold">
                    {incident.title}
                  </h2>
                </div>
                <button onClick={onClose}>
                  <X className="h-5 w-5 text-muted-foreground" />
                </button>
              </div>

              <div className="flex gap-4 mt-3 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  {incident.location.address}
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {formatDistanceToNow(new Date(incident.reportedAt), {
                    addSuffix: true,
                  })}
                </div>
              </div>
            </div>

            {/* CONTENT */}
            <ScrollArea className="flex-1">
              <div className="p-4 space-y-6">

                {/* AI CONFIDENCE */}
                <div className="border rounded-lg p-4 bg-muted/30">
                  <div className="flex justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Brain className="h-4 w-4 text-primary" />
                      <span className="text-sm font-medium">
                        AI Assessment
                      </span>
                    </div>
                    <span
                      className={cn(
                        "text-sm font-semibold",
                        incident.confidence >= 70
                          ? "text-secondary"
                          : incident.confidence >= 40
                          ? "text-high"
                          : "text-critical"
                      )}
                    >
                      {incident.confidence}%
                    </span>
                  </div>

                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className={cn(
                        "h-full",
                        incident.confidence >= 70
                          ? "bg-secondary"
                          : incident.confidence >= 40
                          ? "bg-high"
                          : "bg-critical"
                      )}
                      style={{ width: `${incident.confidence}%` }}
                    />
                  </div>

                  {incident.aiExplanation && (
                    <p className="text-xs text-muted-foreground mt-3">
                      {incident.aiExplanation}
                    </p>
                  )}
                </div>

                {/* USER DESCRIPTION */}
                {incident.description && (
                  <div className="border rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertTriangle className="h-4 w-4" />
                      <span className="text-sm font-medium">
                        User Report
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground whitespace-pre-line">
                      {incident.description}
                    </p>
                  </div>
                )}

                {/* TIMELINE */}
                <Separator />
                <div>
                  <h3 className="text-sm font-medium mb-3">Timeline</h3>
                  {incident.timeline?.map((e) => {
                    const Icon = timelineIcons[e.type] || Clock;
                    return (
                      <div key={e.id} className="flex gap-3 mb-3">
                        <Icon className="h-4 w-4" />
                        <div>
                          <p className="text-sm">{e.description}</p>
                          <p className="text-xs text-muted-foreground">
                            {format(new Date(e.timestamp), "HH:mm:ss")}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </ScrollArea>

            {/* ACTIONS */}
            <div className="p-4 border-t flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => handleStatusUpdate("DISPATCHED")}
              >
                Dispatch
              </Button>
              <Button
                variant="outline"
                className="flex-1"
                onClick={handleAddNote}
              >
                Add Note
              </Button>
              <Button
                className="flex-1"
                onClick={() => handleStatusUpdate("RESOLVED")}
              >
                Resolve
              </Button>
            </div>
          </>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
