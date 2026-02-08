import {
  Users,
  Shield,
  Brain,
  Bell,
  Clock,
  FileText,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { useEffect, useState } from "react";
import { fetchSettings, updateSettings } from "@/lib/settings.api";
import { cn } from "@/lib/utils";

export default function SettingsPage() {
  const [settings, setSettings] = useState<any>(null);
  const [saving, setSaving] = useState(false);

  /* ================= LOAD ================= */
  useEffect(() => {
    fetchSettings().then(setSettings).catch(console.error);
  }, []);

  if (!settings) {
    return (
      <div className="h-[calc(100vh-3.5rem)] flex items-center justify-center text-muted-foreground">
        Loading settings…
      </div>
    );
  }

  /* ================= UPDATE ================= */
  async function toggle(path: string, value: boolean) {
    setSaving(true);

    setSettings((prev: any) => ({
      ...prev,
      [path]: {
        ...prev[path],
        enabled: value,
      },
    }));

    await updateSettings({
      [path]: { enabled: value },
    });

    setSaving(false);
  }

  return (
    <div className="p-4 sm:p-6 bg-muted/40 min-h-[calc(100vh-3.5rem)]">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* ================= HEADER ================= */}
        <div>
          <h1 className="text-xl font-semibold tracking-tight">
            Settings & Governance
          </h1>
          <p className="text-sm text-muted-foreground">
            Platform configuration & administrative controls
          </p>
        </div>

        {/* ================= QUICK SETTINGS ================= */}
        <Card className="rounded-xl shadow-sm">
          <CardHeader>
            <CardTitle className="text-sm">
              Core System Settings
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-5">
            {/* AUTO DISPATCH */}
            <SettingRow
              title="Auto-dispatch (High Confidence)"
              description="Automatically dispatch responders when AI confidence exceeds threshold"
              checked={settings.autoDispatch.enabled}
              onChange={(v) => toggle("autoDispatch", v)}
              disabled={saving}
            />

            <Separator />

            {/* NOTIFICATIONS */}
            <SettingRow
              title="Real-time Notifications"
              description="Push notifications for critical incidents"
              checked={settings.notifications.enabled}
              onChange={(v) => toggle("notifications", v)}
              disabled={saving}
            />

            <Separator />

            {/* SOCIAL MONITORING */}
            <SettingRow
              title="Social Media Monitoring"
              description="Include social platforms as signal sources"
              checked={settings.monitoring.social}
              onChange={(v) =>
                updateSettings({ monitoring: { social: v } }).then(() =>
                  setSettings({
                    ...settings,
                    monitoring: {
                      ...settings.monitoring,
                      social: v,
                    },
                  })
                )
              }
            />
          </CardContent>
        </Card>

        {/* ================= ADVANCED / COMING SOON ================= */}
        <div>
          <h2 className="text-sm font-medium mb-3 text-muted-foreground">
            Advanced Configuration
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[Users, Shield, Brain, Bell, FileText, Clock].map(
              (Icon, i) => (
                <Card
                  key={i}
                  className="rounded-xl border-dashed bg-background"
                >
                  <CardContent className="pt-6 flex gap-4">
                    <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                      <Icon className="h-5 w-5 text-muted-foreground" />
                    </div>

                    <div className="flex-1">
                      <p className="text-sm font-medium">
                        Advanced Configuration
                      </p>
                      <p className="text-xs text-muted-foreground mb-3">
                        Available in upcoming release
                      </p>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled
                      >
                        Coming soon
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================= SETTING ROW ================= */
function SettingRow({
  title,
  description,
  checked,
  onChange,
  disabled,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className="text-sm font-medium">{title}</p>
        <p className="text-xs text-muted-foreground max-w-md">
          {description}
        </p>
      </div>

      <Switch
        checked={checked}
        onCheckedChange={onChange}
        disabled={disabled}
      />
    </div>
  );
}
