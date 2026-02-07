import {
  AlertTriangle,
  MapPin,
  Camera,
  Upload,
  Send,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { createIncident } from "@/lib/incidents.api";

const incidentTypes = [
  { id: "fire", label: "Fire", icon: "🔥" },
  { id: "medical", label: "Medical", icon: "🚑" },
  { id: "traffic", label: "Traffic", icon: "🚗" },
  { id: "crime", label: "Crime", icon: "🚨" },
  { id: "hazard", label: "Hazard", icon: "⚠️" },
  { id: "other", label: "Other", icon: "📋" },
];

export default function ReportIncident() {
  const [step, setStep] = useState(1);
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit() {
    if (!selectedType) return;

    setSubmitting(true);

    try {
      await createIncident({
        title: `Reported ${selectedType} incident`,
        description,
        source: "CITIZEN",
        location: {
          lat: 37.7849,
          lng: -122.4094,
          address: "Reported by citizen",
        },
      });

      alert("Incident reported successfully");

      // reset flow
      setStep(1);
      setSelectedType(null);
      setDescription("");
    } catch (err) {
      console.error(err);
      alert("Failed to submit incident");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center p-8">
      <div className="w-full max-w-lg">
        {/* Progress */}
        <div className="flex items-center gap-2 mb-8">
          {[1, 2, 3, 4].map((s) => (
            <div key={s} className="flex-1 flex items-center gap-2">
              <div
                className={cn(
                  "h-2 flex-1 rounded-full",
                  s <= step ? "bg-primary" : "bg-muted"
                )}
              />
            </div>
          ))}
        </div>

        {/* STEP 1 — TYPE */}
        {step === 1 && (
          <div>
            <div className="text-center mb-8">
              <AlertTriangle className="h-12 w-12 text-primary mx-auto mb-4" />
              <h1 className="text-2xl font-semibold mb-2">
                Report an Incident
              </h1>
              <p className="text-muted-foreground">
                Select the type of incident
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-8">
              {incidentTypes.map((type) => (
                <button
                  key={type.id}
                  onClick={() => setSelectedType(type.id)}
                  className={cn(
                    "p-4 rounded-lg border-2 text-left transition-all",
                    selectedType === type.id
                      ? "border-primary bg-primary/10"
                      : "border-border hover:border-muted-foreground"
                  )}
                >
                  <span className="text-2xl block mb-2">{type.icon}</span>
                  <span className="text-sm font-medium">
                    {type.label}
                  </span>
                </button>
              ))}
            </div>

            <Button
              className="w-full"
              disabled={!selectedType}
              onClick={() => setStep(2)}
            >
              Continue
            </Button>
          </div>
        )}

        {/* STEP 2 — LOCATION */}
        {step === 2 && (
          <div>
            <div className="text-center mb-8">
              <MapPin className="h-12 w-12 text-primary mx-auto mb-4" />
              <h1 className="text-2xl font-semibold mb-2">
                Confirm Location
              </h1>
              <p className="text-muted-foreground">
                Using your current location
              </p>
            </div>

            <div className="bg-muted rounded-lg p-6 mb-6 text-center">
              <div className="h-40 bg-map-background rounded-md mb-4 flex items-center justify-center">
                <MapPin className="h-8 w-8 text-primary" />
              </div>
              <p className="text-sm font-medium">
                350 Mission St, San Francisco, CA
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                GPS: 37.7849, -122.4094
              </p>
            </div>

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep(1)} className="flex-1">
                Back
              </Button>
              <Button onClick={() => setStep(3)} className="flex-1">
                Confirm Location
              </Button>
            </div>
          </div>
        )}

        {/* STEP 3 — DESCRIPTION */}
        {step === 3 && (
          <div>
            <div className="text-center mb-8">
              <h1 className="text-2xl font-semibold mb-2">
                What happened?
              </h1>
              <p className="text-muted-foreground">
                Describe the incident (optional)
              </p>
            </div>

            <Textarea
              placeholder="Describe what you see..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="min-h-[120px] mb-6"
            />

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep(2)} className="flex-1">
                Back
              </Button>
              <Button onClick={() => setStep(4)} className="flex-1">
                Continue
              </Button>
            </div>
          </div>
        )}

        {/* STEP 4 — SUBMIT */}
        {step === 4 && (
          <div>
            <div className="text-center mb-8">
              <Camera className="h-12 w-12 text-primary mx-auto mb-4" />
              <h1 className="text-2xl font-semibold mb-2">
                Submit Report
              </h1>
              <p className="text-muted-foreground">
                You can add media later
              </p>
            </div>

            <div className="border-2 border-dashed rounded-lg p-8 text-center mb-6">
              <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                Media upload coming soon
              </p>
            </div>

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep(3)} className="flex-1">
                Back
              </Button>
              <Button
                className="flex-1 gap-2"
                onClick={handleSubmit}
                disabled={submitting}
              >
                <Send className="h-4 w-4" />
                {submitting ? "Submitting..." : "Submit Report"}
              </Button>
            </div>
          </div>
        )}

        <p className="text-xs text-center text-muted-foreground mt-8">
          If you are in immediate danger, please call emergency services.
        </p>
      </div>
    </div>
  );
}
