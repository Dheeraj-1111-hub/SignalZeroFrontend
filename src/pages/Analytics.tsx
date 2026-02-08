import {
  Target,
  TrendingUp,
  TrendingDown,
  Minus,
  MapPin,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { fetchAnalytics } from "@/lib/analytics.api";

/* ---------------- TYPES ---------------- */
interface Hotspot {
  _id: {
    lat: number;
    lng: number;
  };
  count: number;
}

export default function Analytics() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedHotspot, setSelectedHotspot] =
    useState<Hotspot | null>(null);

  useEffect(() => {
    fetchAnalytics()
      .then(setData)
      .catch(() => setError("Failed to load analytics"));
  }, []);

  if (error) {
    return (
      <div className="h-[calc(100vh-3.5rem)] flex items-center justify-center text-critical">
        {error}
      </div>
    );
  }

  if (!data) {
    return (
      <div className="h-[calc(100vh-3.5rem)] flex items-center justify-center text-muted-foreground">
        Loading analytics…
      </div>
    );
  }

  const hasHistory = data.totalIncidents > 0;

  const metrics = [
    {
      label: "Avg Response Time",
      value: data.avgResponseMins || "—",
      unit: data.avgResponseMins ? "min" : "",
      trend: hasHistory ? "down" : "none",
      change: hasHistory ? 12 : null,
      good: true,
    },
    {
      label: "Total Incidents",
      value: data.totalIncidents,
      unit: "",
      trend: hasHistory ? "up" : "none",
      change: hasHistory ? 8 : null,
      good: false,
    },
    {
      label: "SLA Breaches",
      value: data.slaBreaches,
      unit: "",
      trend:
        data.slaBreaches === 0
          ? "down"
          : data.slaBreaches > 0
          ? "up"
          : "none",
      change: data.slaBreaches === 0 ? null : 5,
      good: data.slaBreaches === 0,
    },
    {
      label: "System Health",
      value: data.slaBreaches === 0 ? "Operational" : "Attention",
      unit: "",
      trend: "none",
      change: null,
      good: data.slaBreaches === 0,
    },
  ];

  return (
    <div className="p-6 space-y-8">
      {/* ---------------- HEADER ---------------- */}
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          Analytics & Insights
        </h1>
        <p className="text-sm text-muted-foreground">
          Real-time system performance and incident trends
        </p>
      </div>

      {/* ---------------- METRICS ---------------- */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m) => (
          <Card
            key={m.label}
            className="border border-border/60 shadow-sm"
          >
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-muted-foreground">
                {m.label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex justify-between items-end">
                <div>
                  <span className="text-3xl font-semibold">
                    {m.value}
                  </span>
                  <span className="ml-1 text-muted-foreground">
                    {m.unit}
                  </span>
                </div>

                {m.trend !== "none" && m.change !== null ? (
                  <div
                    className={cn(
                      "flex items-center gap-1 text-sm",
                      m.good ? "text-secondary" : "text-critical"
                    )}
                  >
                    {m.trend === "up" ? (
                      <TrendingUp className="h-4 w-4" />
                    ) : (
                      <TrendingDown className="h-4 w-4" />
                    )}
                    <span>{m.change}%</span>
                  </div>
                ) : (
                  <Minus className="h-3 w-3 text-muted-foreground" />
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* ---------------- HOTSPOTS ---------------- */}
      <Card className="border border-border/60">
        <CardHeader>
          <CardTitle className="flex gap-2 text-sm font-medium">
            <MapPin className="h-4 w-4" />
            Incident Hotspots
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {data.heatmap.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No hotspot data yet.
            </p>
          ) : (
            data.heatmap.map((h: Hotspot, i: number) => (
              <button
                key={i}
                onClick={() => setSelectedHotspot(h)}
                className={cn(
                  "w-full flex justify-between items-center rounded-md px-3 py-2 text-sm border transition",
                  selectedHotspot === h
                    ? "border-primary bg-primary/5"
                    : "border-border hover:bg-muted/40"
                )}
              >
                <span className="font-mono text-xs">
                  {h._id.lat.toFixed(3)}, {h._id.lng.toFixed(3)}
                </span>
                <span className="font-medium">
                  {h.count}
                </span>
              </button>
            ))
          )}
        </CardContent>
      </Card>

      {/* ---------------- SLA ---------------- */}
      <Card className="border border-border/60">
        <CardHeader>
          <CardTitle className="flex gap-2 text-sm font-medium">
            <Target className="h-4 w-4" />
            SLA Monitoring
          </CardTitle>
        </CardHeader>
        <CardContent>
          SLA Breaches:{" "}
          <strong
            className={
              data.slaBreaches > 0
                ? "text-critical"
                : "text-secondary"
            }
          >
            {data.slaBreaches}
          </strong>
        </CardContent>
      </Card>

      {/* ---------------- MAP ---------------- */}
      {selectedHotspot && (
        <MapView
          focusLocation={{
            lat: selectedHotspot._id.lat,
            lng: selectedHotspot._id.lng,
          }}
        />
      )}
    </div>
  );
}
