import {
  Server,
  Database,
  Cpu,
  Clock,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import { fetchSystemHealth } from "@/lib/system.api";

export default function SystemHealth() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetchSystemHealth().then(setData).catch(console.error);
  }, []);

  if (!data) {
    return (
      <div className="h-[calc(100vh-3.5rem)] flex items-center justify-center text-muted-foreground">
        Loading system health…
      </div>
    );
  }

  const operationalCount = data.services.filter(
    (s: any) => s.status === "operational"
  ).length;

  return (
    <div className="p-6 space-y-6">
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">System Health</h1>
          <p className="text-sm text-muted-foreground">
            Real-time infrastructure monitoring
          </p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-secondary/20 text-secondary rounded-lg">
          <CheckCircle className="h-5 w-5" />
          <span className="text-sm font-medium">
            {operationalCount}/{data.services.length} Services Operational
          </span>
        </div>
      </div>

      {/* SERVICES */}
      <div className="grid grid-cols-4 gap-4">
        {data.services.map((service: any) => (
          <Card
            key={service.name}
            className={cn(
              service.status === "degraded" && "border-high/50"
            )}
          >
            <CardContent className="pt-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div
                    className={cn(
                      "h-2 w-2 rounded-full",
                      service.status === "operational"
                        ? "bg-secondary"
                        : "bg-high"
                    )}
                  />
                  <span className="text-sm font-medium">
                    {service.name}
                  </span>
                </div>
                {service.status !== "operational" && (
                  <AlertTriangle className="h-4 w-4 text-high" />
                )}
              </div>
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{service.latency}ms</span>
                <span>{service.uptime}% uptime</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* QUEUES + AI */}
      <div className="grid grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Database className="h-4 w-4" />
              Queue Backlogs
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {data.queues.map((q: any) => (
              <div key={q.name}>
                <div className="flex justify-between text-sm mb-1">
                  <span>{q.name}</span>
                  <span className="text-muted-foreground">
                    {q.current}/{q.max} ({q.processing}/s)
                  </span>
                </div>
                <div className="h-2 bg-muted rounded-full">
                  <div
                    className={cn(
                      "h-full rounded-full",
                      q.current / q.max > 0.8
                        ? "bg-critical"
                        : q.current / q.max > 0.5
                        ? "bg-high"
                        : "bg-secondary"
                    )}
                    style={{ width: `${(q.current / q.max) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Cpu className="h-4 w-4" />
              AI Model Performance
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <Metric label="Avg Latency (ms)" value={data.ai.avgLatency} />
            <Metric label="Accuracy (7d)" value={`${data.ai.accuracy7d}%`} />
            <Metric label="Predictions Today" value={data.ai.predictionsToday} />
            <Metric
              label="Accuracy Drift"
              value={`${data.ai.drift}%`}
              highlight
            />
          </CardContent>
        </Card>
      </div>

      {/* DATA FRESHNESS */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Data Freshness
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-6 gap-4">
          {data.dataFreshness.map((d: any) => (
            <div key={d.source} className="text-center">
              <div className="h-2 w-2 bg-secondary rounded-full mx-auto mb-2" />
              <p className="text-xs font-medium">{d.source}</p>
              <p className="text-xs text-muted-foreground">{d.age}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

/* ---------- SMALL METRIC CARD ---------- */
function Metric({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string | number;
  highlight?: boolean;
}) {
  return (
    <div className="bg-muted rounded-lg p-4 text-center">
      <p
        className={cn(
          "text-2xl font-bold",
          highlight && "text-secondary"
        )}
      >
        {value}
      </p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}
