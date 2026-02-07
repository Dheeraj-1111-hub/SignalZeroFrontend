import {
  Navigation,
  MapPin,
  Clock,
  CheckCircle,
  AlertTriangle,
  Phone,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SeverityBadge } from "@/components/incidents/SeverityBadge";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import { socket } from "@/lib/socket";

type Status = "idle" | "enroute" | "onsite" | "resolved";

interface Incident {
  id: string;
  title: string;
  severity: "low" | "medium" | "high" | "critical";
  address: string;
  notes?: string;
  eta?: number;
}

export default function ResponderConsole() {
  const [status, setStatus] = useState<Status>("enroute");
  const [incident, setIncident] = useState<Incident | null>(null);
  const [eta, setEta] = useState<number | null>(null);
  const [lastSync, setLastSync] = useState<Date | null>(null);

  // 🔑 TEMP: Real responderId from MongoDB Atlas
  const responderId = "698218addd2b07651757df38";

  /* -----------------------------------------
     SOCKET: RECEIVE INCIDENT ASSIGNMENTS
     ----------------------------------------- */
  useEffect(() => {
    const onAssigned = (data: any) => {
      setIncident({
        id: data.id,
        title: data.title,
        severity: data.severity,
        address: data.address,
        notes: data.notes,
        eta: data.responderEta,
      });

      setEta(data.responderEta);
      setLastSync(new Date());
    };

    const onEtaUpdate = (data: any) => {
      setEta((prev) => {
        if (!incident || data.incidentId !== incident.id) return prev;
        setLastSync(new Date());
        return data.eta;
      });
    };

    socket.on("responder:assigned", onAssigned);
    socket.on("incident:eta:update", onEtaUpdate);

    return () => {
      socket.off("responder:assigned", onAssigned);
      socket.off("incident:eta:update", onEtaUpdate);
    };
  }, [incident]);

  /* -----------------------------------------
     SOCKET: SEND GPS LOCATION (SIMULATED)
     ----------------------------------------- */
  useEffect(() => {
    const interval = setInterval(() => {
      if (!socket.connected) return;

      // 🔥 Simulated GPS (replace with real GPS later)
      const lat = 12.9716 + Math.random() * 0.005;
      const lng = 77.5946 + Math.random() * 0.005;

      socket.emit("responder:location", {
        responderId,
        lat,
        lng,
      });

      setLastSync(new Date());
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const statusConfig = {
    idle: {
      label: "Idle",
      color: "bg-muted",
      next: "enroute" as Status,
      nextLabel: "En Route",
    },
    enroute: {
      label: "En Route",
      color: "bg-high",
      next: "onsite" as Status,
      nextLabel: "On Site",
    },
    onsite: {
      label: "On Site",
      color: "bg-primary",
      next: "resolved" as Status,
      nextLabel: "Resolved",
    },
    resolved: {
      label: "Resolved",
      color: "bg-secondary",
      next: "idle" as Status,
      nextLabel: "Clear",
    },
  };

  if (!incident) {
    return (
      <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center text-muted-foreground">
        Waiting for dispatch…
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-background p-4 max-w-lg mx-auto">
      {/* STATUS */}
      <div
        className={cn(
          "p-4 rounded-lg text-center mb-4",
          statusConfig[status].color
        )}
      >
        <p className="text-sm opacity-80">Current Status</p>
        <p className="text-2xl font-bold">
          {statusConfig[status].label}
        </p>
      </div>

      {/* INCIDENT */}
      <div className="bg-card border rounded-lg p-4 mb-4">
        <div className="flex items-start justify-between mb-3">
          <SeverityBadge severity={incident.severity} />
          <span className="text-xs text-muted-foreground">Assigned</span>
        </div>

        <h2 className="text-lg font-semibold mb-2">{incident.title}</h2>

        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
          <MapPin className="h-4 w-4" />
          <span>{incident.address}</span>
        </div>

        {incident.notes && (
          <div className="bg-muted/50 rounded-lg p-3 mb-4">
            <p className="text-sm text-muted-foreground">
              {incident.notes}
            </p>
          </div>
        )}

        {/* ETA */}
        {status === "enroute" && eta !== null && (
          <div className="flex items-center justify-between py-3 border-t">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                Estimated Arrival
              </span>
            </div>
            <span className="text-xl font-bold">{eta} min</span>
          </div>
        )}
      </div>

      {/* ACTIONS */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <Button variant="outline" size="lg" className="h-14 gap-2">
          <Navigation className="h-5 w-5" />
          Navigate
        </Button>
        <Button variant="outline" size="lg" className="h-14 gap-2">
          <Phone className="h-5 w-5" />
          Contact
        </Button>
      </div>

      {/* STATUS CHANGE */}
      <Button
        size="lg"
        className="w-full h-16 text-lg gap-2"
        onClick={() => {
          const next = statusConfig[status].next;
          setStatus(next);

          socket.emit("responder:status", {
            responderId,
            status: next,
            incidentId: incident.id,
          });

          setLastSync(new Date());
        }}
      >
        {status === "resolved" ? (
          <CheckCircle className="h-6 w-6" />
        ) : (
          <AlertTriangle className="h-6 w-6" />
        )}
        Mark as {statusConfig[status].nextLabel}
      </Button>

      {/* SYNC STATUS */}
      <div className="mt-6 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-secondary/20 text-secondary rounded-full text-xs">
          <span className="h-1.5 w-1.5 rounded-full bg-secondary" />
          {lastSync
            ? `Online · Last sync ${Math.floor(
                (Date.now() - lastSync.getTime()) / 1000
              )}s ago`
            : "Connecting…"}
        </div>
      </div>
    </div>
  );
}
