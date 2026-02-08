// src/components/incidents/IncidentCard.tsx
import { Clock, MapPin, Users, ChevronRight } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Incident } from "@/types/incident";
import { SeverityBadge } from "./SeverityBadge";
import { SourceBadge } from "./SourceBadge";
import { cn } from "@/lib/utils";

interface IncidentCardProps {
  incident: Incident;
  isSelected?: boolean;
  onClick?: () => void;
}

export function IncidentCard({
  incident,
  isSelected,
  onClick,
}: IncidentCardProps) {
  const reportedDate = new Date(incident.reportedAt);

  return (
    <div
      onClick={onClick}
      className={cn(
        // Base
        "group relative cursor-pointer select-none",
        "border-b border-border bg-card",
        "transition-all duration-200",

        // Hover
        "hover:bg-muted/40",

        // Selected state (command-center highlight)
        isSelected &&
          "bg-accent/60 border-l-4 border-l-primary shadow-sm"
      )}
    >
      <div className="p-4 space-y-3">
        {/* ================= HEADER ================= */}
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-sm font-semibold leading-snug text-foreground line-clamp-2">
            {incident.title}
          </h3>

          <div className="flex items-center gap-2">
            <SeverityBadge severity={incident.severity} />
            <ChevronRight
              className={cn(
                "h-4 w-4 text-muted-foreground transition-transform",
                "group-hover:translate-x-0.5",
                isSelected && "text-primary"
              )}
            />
          </div>
        </div>

        {/* ================= LOCATION ================= */}
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">
            {incident.location?.address ?? "Unknown location"}
          </span>
        </div>

        {/* ================= FOOTER ================= */}
        <div className="flex items-center justify-between gap-4">
          {/* LEFT */}
          <div className="flex items-center gap-3">
            <SourceBadge source={incident.source} />
            <span className="text-xs text-muted-foreground">
              {incident.confidence}% confidence
            </span>
          </div>

          {/* RIGHT */}
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            {incident.responderEta && (
              <div className="flex items-center gap-1">
                <Users className="h-3.5 w-3.5" />
                <span>{incident.responderEta}m</span>
              </div>
            )}

            <div className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              <span>
                {isNaN(reportedDate.getTime())
                  ? "Just now"
                  : formatDistanceToNow(reportedDate, {
                      addSuffix: true,
                    })}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ================= ACTIVE INDICATOR ================= */}
      {isSelected && (
        <div className="absolute inset-x-0 bottom-0 h-[2px] bg-primary/70" />
      )}
    </div>
  );
}
