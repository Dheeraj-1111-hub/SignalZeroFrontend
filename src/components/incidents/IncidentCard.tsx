import { Clock, MapPin, Users } from "lucide-react";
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

export function IncidentCard({ incident, isSelected, onClick }: IncidentCardProps) {
  const reportedDate = new Date(incident.reportedAt);

  return (
    <div
      onClick={onClick}
      className={cn(
        "p-4 border-b border-border cursor-pointer transition-colors",
        "hover:bg-muted/50",
        isSelected && "bg-accent border-l-2 border-l-primary"
      )}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <h3 className="text-sm font-medium text-foreground leading-tight">
          {incident.title}
        </h3>
        <SeverityBadge severity={incident.severity} />
      </div>

      <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-3">
        <MapPin className="h-3 w-3" />
        <span className="truncate">
          {incident.location?.address ?? "Unknown location"}
        </span>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SourceBadge source={incident.source} />
          <span className="text-xs text-muted-foreground">
            {incident.confidence}% conf.
          </span>
        </div>

        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          {incident.responderEta && (
            <div className="flex items-center gap-1">
              <Users className="h-3 w-3" />
              <span>ETA {incident.responderEta}m</span>
            </div>
          )}
          <div className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            <span>
              {isNaN(reportedDate.getTime())
                ? "Just now"
                : formatDistanceToNow(reportedDate, { addSuffix: true })}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
