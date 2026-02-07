import { useState } from 'react';
import { Filter, RefreshCw } from 'lucide-react';
import { Incident, Severity } from '@/types/incident';
import { IncidentCard } from './IncidentCard';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface IncidentFeedProps {
  incidents: Incident[];
  selectedIncidentId?: string;
  onSelectIncident: (incident: Incident) => void;
}

const severityFilters: { value: Severity | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'critical', label: 'Critical' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

export function IncidentFeed({ incidents, selectedIncidentId, onSelectIncident }: IncidentFeedProps) {
  const [filter, setFilter] = useState<Severity | 'all'>('all');

  const filteredIncidents = filter === 'all'
    ? incidents
    : incidents.filter((i) => i.severity === filter);

  // Sort by severity and time
  const sortedIncidents = [...filteredIncidents].sort((a, b) => {
    const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    const severityDiff = severityOrder[a.severity] - severityOrder[b.severity];
    if (severityDiff !== 0) return severityDiff;
    return (
  new Date(b.reportedAt).getTime() -
  new Date(a.reportedAt).getTime()
);

  });

  return (
    <div className="h-full flex flex-col bg-card border-l border-border">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-sm font-semibold text-foreground">Live Incidents</h2>
            <p className="text-xs text-muted-foreground">{sortedIncidents.length} active</p>
          </div>
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-1">
          {severityFilters.map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={cn(
                'px-2.5 py-1 text-xs font-medium rounded-md transition-colors',
                filter === f.value
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-muted'
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Incident List */}
      <ScrollArea className="flex-1">
        {sortedIncidents.length === 0 ? (
          <div className="p-8 text-center">
            <Filter className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">No incidents match filter</p>
          </div>
        ) : (
          sortedIncidents.map((incident) => (
            <IncidentCard
              key={incident.id}
              incident={incident}
              isSelected={incident.id === selectedIncidentId}
              onClick={() => onSelectIncident(incident)}
            />
          ))
        )}
      </ScrollArea>
    </div>
  );
}
