// src/components/incidents/IncidentFeed.tsx
import { useState } from "react";
import {
  Filter,
  RefreshCw,
  AlertTriangle,
} from "lucide-react";
import { Incident, Severity } from "@/types/incident";
import { IncidentCard } from "./IncidentCard";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface IncidentFeedProps {
  incidents: Incident[];
  selectedIncidentId?: string;
  onSelectIncident: (incident: Incident) => void;
}

const severityFilters: {
  value: Severity | "all";
  label: string;
  tone?: string;
}[] = [
  { value: "all", label: "All" },
  { value: "critical", label: "Critical", tone: "text-critical" },
  { value: "high", label: "High", tone: "text-high" },
  { value: "medium", label: "Medium", tone: "text-warning" },
  { value: "low", label: "Low", tone: "text-secondary" },
];

export function IncidentFeed({
  incidents,
  selectedIncidentId,
  onSelectIncident,
}: IncidentFeedProps) {
  const [filter, setFilter] =
    useState<Severity | "all">("all");

  /* ================= FILTER ================= */
  const filtered =
    filter === "all"
      ? incidents
      : incidents.filter((i) => i.severity === filter);

  /* ================= SORT ================= */
  const sorted = [...filtered].sort((a, b) => {
    const order = {
      critical: 0,
      high: 1,
      medium: 2,
      low: 3,
    };
    const severityDiff =
      order[a.severity] - order[b.severity];
    if (severityDiff !== 0) return severityDiff;

    return (
      new Date(b.reportedAt).getTime() -
      new Date(a.reportedAt).getTime()
    );
  });

  return (
    <aside className="h-full w-full sm:w-[360px] bg-card border-l border-border flex flex-col">
      {/* ================= HEADER ================= */}
      <div className="p-4 border-b border-border space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-sm font-semibold tracking-tight">
              Live Incidents
            </h2>
            <p className="text-xs text-muted-foreground">
              {sorted.length} active
            </p>
          </div>

          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            aria-label="Refresh incidents"
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>

        {/* ================= FILTER TABS ================= */}
        <div className="flex flex-wrap gap-1">
          {severityFilters.map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={cn(
                "px-3 py-1 text-xs font-medium rounded-md transition-all",
                "border border-transparent",
                filter === f.value
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-muted",
                f.tone && filter === f.value && f.tone
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* ================= LIST ================= */}
      <ScrollArea className="flex-1">
        {sorted.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center p-8 text-center">
            <AlertTriangle className="h-8 w-8 text-muted-foreground mb-3" />
            <p className="text-sm font-medium">
              No incidents found
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Try adjusting the severity filter
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {sorted.map((incident) => (
              <IncidentCard
                key={incident.id}
                incident={incident}
                isSelected={
                  incident.id === selectedIncidentId
                }
                onClick={() => onSelectIncident(incident)}
              />
            ))}
          </div>
        )}
      </ScrollArea>
    </aside>
  );
}
