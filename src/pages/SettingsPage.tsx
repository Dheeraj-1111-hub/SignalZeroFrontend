import { Users, Shield, Brain, Bell, Clock, FileText } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { useEffect, useState } from "react";
import { fetchSettings, updateSettings } from "@/lib/settings.api";

export default function SettingsPage() {
  const [settings, setSettings] = useState<any>(null);
  const [saving, setSaving] = useState(false);

  /* ---------- LOAD SETTINGS ---------- */
  useEffect(() => {
    fetchSettings().then(setSettings).catch(console.error);
  }, []);

  if (!settings) {
    return (
      <div className="p-6 text-muted-foreground">
        Loading settings…
      </div>
    );
  }

  /* ---------- UPDATE HELPER ---------- */
  async function toggle(path: string, value: boolean) {
    setSaving(true);

    const updated = {
      ...settings,
      [path]: {
        ...settings[path],
        enabled: value,
      },
    };

    setSettings(updated);

    await updateSettings({
      [path]: { enabled: value },
    });

    setSaving(false);
  }

  return (
    <div className="p-6 max-w-4xl">
      <div className="mb-6">
        <h1 className="text-xl font-semibold">Settings & Governance</h1>
        <p className="text-sm text-muted-foreground">
          System configuration and administration
        </p>
      </div>

      {/* QUICK SETTINGS */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-sm">Quick Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* AUTO DISPATCH */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">
                Auto-dispatch for high confidence
              </p>
              <p className="text-xs text-muted-foreground">
                Dispatch when AI confidence exceeds threshold
              </p>
            </div>
            <Switch
              checked={settings.autoDispatch.enabled}
              onCheckedChange={(v) =>
                toggle("autoDispatch", v)
              }
              disabled={saving}
            />
          </div>

          <Separator />

          {/* NOTIFICATIONS */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">
                Real-time notifications
              </p>
              <p className="text-xs text-muted-foreground">
                Push notifications for critical incidents
              </p>
            </div>
            <Switch
              checked={settings.notifications.enabled}
              onCheckedChange={(v) =>
                toggle("notifications", v)
              }
              disabled={saving}
            />
          </div>

          <Separator />

          {/* SOCIAL MONITORING */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">
                Social media monitoring
              </p>
              <p className="text-xs text-muted-foreground">
                Include social media as a signal source
              </p>
            </div>
            <Switch
              checked={settings.monitoring.social}
              onCheckedChange={(v) =>
                updateSettings({
                  monitoring: { social: v },
                }).then(() =>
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
          </div>
        </CardContent>
      </Card>

      {/* PLACEHOLDER CARDS (Phase 20+) */}
      <div className="grid grid-cols-2 gap-4">
        {[Users, Shield, Brain, Bell, FileText, Clock].map(
          (Icon, i) => (
            <Card key={i}>
              <CardContent className="pt-6 flex gap-4">
                <div className="p-2 bg-muted rounded-lg">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-medium">
                    Advanced Configuration
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Available in next phase
                  </p>
                  <Button size="sm" variant="outline" disabled>
                    Coming soon
                  </Button>
                </div>
              </CardContent>
            </Card>
          )
        )}
      </div>
    </div>
  );
}
