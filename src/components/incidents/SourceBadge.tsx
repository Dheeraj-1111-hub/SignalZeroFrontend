import { Camera, Radio, User, Share2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { IncidentSource } from '@/types/incident';

interface SourceBadgeProps {
  source: IncidentSource;
  className?: string;
}

const sourceConfig: Record<IncidentSource, { icon: React.ElementType; label: string }> = {
  sensor: { icon: Radio, label: 'Sensor' },
  citizen: { icon: User, label: 'Citizen' },
  social: { icon: Share2, label: 'Social' },
  camera: { icon: Camera, label: 'Camera' },
};

export function SourceBadge({ source, className }: SourceBadgeProps) {
  const config = sourceConfig[source];
  const Icon = config.icon;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded bg-muted text-muted-foreground',
        className
      )}
    >
      <Icon className="h-3 w-3" />
      {config.label}
    </span>
  );
}
