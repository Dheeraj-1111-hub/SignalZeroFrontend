import {
  AlertTriangle,
  MapPin,
  Camera,
  Upload,
  Send,
  ArrowLeft,
} from "lucide-react";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { createIncident } from "@/lib/incidents.api";

const incidentTypes = [
  { id: "fire", label: "Fire", emoji: "🔥" },
  { id: "medical", label: "Medical", emoji: "🚑" },
  { id: "traffic", label: "Traffic", emoji: "🚗" },
  { id: "crime", label: "Crime", emoji: "🚨" },
  { id: "hazard", label: "Hazard", emoji: "⚠️" },
  { id: "other", label: "Other", emoji: "📋" },
];

export default function ReportIncident() {
  const [step, setStep] = useState(1);
  const [type, setType] = useState<string | null>(null);
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  /* ---------- LOCATION ---------- */
  const [location, setLocation] = useState<{
    lat: number;
    lng: number;
    address: string;
  } | null>(null);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          address: "Detected via GPS",
        });
      },
      () => {
        setLocation({
          lat: 0,
          lng: 0,
          address: "Location unavailable",
        });
      }
    );
  }, []);

  async function handleSubmit() {
    if (!type || !location) return;

    setSubmitting(true);
    try {
      await createIncident({
        title: `Reported ${type} incident`,
        description,
        source: "CITIZEN",
        location,
      });

      alert("Incident reported successfully");

      setStep(1);
      setType(null);
      setDescription("");
    } catch {
      alert("Failed to submit incident");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-xl bg-card border rounded-2xl shadow-xl p-6 sm:p-8"
      >
        {/* ---------- PROGRESS ---------- */}
        <div className="flex gap-2 mb-8">
          {[1, 2, 3, 4].map((s) => (
            <div
              key={s}
              className={cn(
                "h-2 flex-1 rounded-full",
                s <= step ? "bg-primary" : "bg-muted"
              )}
            />
          ))}
        </div>

        <AnimatePresence mode="wait">
          {/* ================= STEP 1 ================= */}
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
            >
              <div className="text-center mb-8">
                <AlertTriangle className="h-10 w-10 text-primary mx-auto mb-3" />
                <h1 className="text-2xl font-semibold">Report an Incident</h1>
                <p className="text-muted-foreground">
                  Select the type of incident
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8">
                {incidentTypes.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setType(t.id)}
                    className={cn(
                      "rounded-xl border p-4 text-left transition-all",
                      "hover:shadow-md",
                      type === t.id
                        ? "border-primary bg-primary/10"
                        : "border-border"
                    )}
                  >
                    <span className="text-2xl block mb-2">{t.emoji}</span>
                    <span className="text-sm font-medium">{t.label}</span>
                  </button>
                ))}
              </div>

              <Button
                className="w-full h-11"
                disabled={!type}
                onClick={() => setStep(2)}
              >
                Continue
              </Button>
            </motion.div>
          )}

          {/* ================= STEP 2 ================= */}
          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
            >
              <div className="text-center mb-6">
                <MapPin className="h-10 w-10 text-primary mx-auto mb-3" />
                <h1 className="text-2xl font-semibold">Confirm Location</h1>
                <p className="text-muted-foreground">
                  Using your current position
                </p>
              </div>

              <div className="rounded-xl bg-muted/40 p-5 text-center mb-6">
                <p className="text-sm font-medium">
                  {location?.address}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {location?.lat.toFixed(4)}, {location?.lng.toFixed(4)}
                </p>
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setStep(1)}
                >
                  <ArrowLeft className="h-4 w-4 mr-1" />
                  Back
                </Button>
                <Button className="flex-1" onClick={() => setStep(3)}>
                  Confirm
                </Button>
              </div>
            </motion.div>
          )}

          {/* ================= STEP 3 ================= */}
          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
            >
              <h1 className="text-2xl font-semibold mb-2">
                What happened?
              </h1>
              <p className="text-muted-foreground mb-4">
                Optional description
              </p>

              <Textarea
                placeholder="Describe what you see…"
                className="min-h-[140px] mb-6"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setStep(2)}
                >
                  Back
                </Button>
                <Button className="flex-1" onClick={() => setStep(4)}>
                  Continue
                </Button>
              </div>
            </motion.div>
          )}

          {/* ================= STEP 4 ================= */}
          {step === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
            >
              <div className="text-center mb-6">
                <Camera className="h-10 w-10 text-primary mx-auto mb-3" />
                <h1 className="text-2xl font-semibold">Submit Report</h1>
                <p className="text-muted-foreground">
                  Media upload coming soon
                </p>
              </div>

              <div className="border-2 border-dashed rounded-xl p-6 text-center mb-6">
                <Upload className="h-6 w-6 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  Photos & videos will be supported soon
                </p>
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setStep(3)}
                >
                  Back
                </Button>
                <Button
                  className="flex-1 gap-2"
                  onClick={handleSubmit}
                  disabled={submitting}
                >
                  <Send className="h-4 w-4" />
                  {submitting ? "Submitting…" : "Submit"}
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <p className="text-xs text-center text-muted-foreground mt-8">
          If you are in immediate danger, contact emergency services.
        </p>
      </motion.div>
    </div>
  );
}
