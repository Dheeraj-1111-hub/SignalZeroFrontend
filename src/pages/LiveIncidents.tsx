import { useEffect, useState } from "react";
import { Incident } from "@/types/incident";
import { IncidentMap } from "@/components/map/IncidentMap";
import { IncidentFeed } from "@/components/incidents/IncidentFeed";
import { IncidentDrawer } from "@/components/incidents/IncidentDrawer";
import { fetchIncidents } from "@/lib/incidents.api";
import { normalizeIncident } from "@/lib/normalizeIncident";
import { socket } from "@/lib/socket";
import { motion, AnimatePresence } from "framer-motion";
import { List } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LiveIncidents() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [selectedIncidentId, setSelectedIncidentId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /* ---------------- INITIAL LOAD ---------------- */
  useEffect(() => {
    fetchIncidents()
      .then((data) =>
        setIncidents(
          data
            .map(normalizeIncident)
            .filter((i) => i.status !== "RESOLVED")
        )
      )
      .catch((err) => {
        if (err.message?.includes("401")) {
          setError("Session expired. Please login again.");
        } else {
          setError("Failed to load live incidents");
        }
      })
      .finally(() => setLoading(false));
  }, []);

  /* ---------------- REALTIME ---------------- */
  useEffect(() => {
    function upsert(raw: any) {
      const updated = normalizeIncident(raw);
      setIncidents((prev) =>
        prev.some((i) => i.id === updated.id)
          ? prev.map((i) => (i.id === updated.id ? updated : i))
          : [updated, ...prev]
      );
    }

    socket.on("incident:new", upsert);
    socket.on("incident:status", upsert);
    socket.on("incident:timeline:add", upsert);

    return () => {
      socket.off("incident:new", upsert);
      socket.off("incident:status", upsert);
      socket.off("incident:timeline:add", upsert);
    };
  }, []);

  /* ---------------- MOBILE FEED STATE ---------------- */
  const [mobileFeedOpen, setMobileFeedOpen] = useState(false);

  /* ---------------- STATES ---------------- */
  if (loading) {
    return (
      <div className="h-[calc(100vh-3.5rem)] flex items-center justify-center text-muted-foreground">
        Loading live incidents…
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-[calc(100vh-3.5rem)] flex items-center justify-center text-critical">
        {error}
      </div>
    );
  }

  return (
    <div className="relative h-[calc(100vh-3.5rem)] overflow-hidden">
      {/* ================= MAP ================= */}
      <div className="absolute inset-0 z-0">
        <IncidentMap
          incidents={incidents}
          selectedIncidentId={selectedIncidentId}
          onSelectIncident={(i) => setSelectedIncidentId(i.id)}
        />
      </div>

      {/* ================= DESKTOP FEED ================= */}
      <div className="hidden md:block absolute right-0 top-0 bottom-0 w-[380px] z-10 bg-card border-l shadow-lg">
        <IncidentFeed
          incidents={incidents}
          selectedIncidentId={selectedIncidentId}
          onSelectIncident={(i) => setSelectedIncidentId(i.id)}
        />
      </div>

      {/* ================= MOBILE FEED BUTTON ================= */}
      <div className="md:hidden absolute bottom-4 right-4 z-20">
        <Button
          size="icon"
          className="h-12 w-12 rounded-full shadow-xl"
          onClick={() => setMobileFeedOpen(true)}
        >
          <List className="h-5 w-5" />
        </Button>
      </div>

      {/* ================= MOBILE FEED SHEET ================= */}
      <AnimatePresence>
        {mobileFeedOpen && (
          <>
            {/* Overlay */}
            <motion.div
              className="fixed inset-0 bg-black/40 z-30"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileFeedOpen(false)}
            />

            {/* Bottom Sheet */}
            <motion.div
              className="fixed left-0 right-0 bottom-0 h-[70%] bg-card z-40 rounded-t-2xl shadow-2xl overflow-hidden"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
            >
              <div className="h-10 flex items-center justify-center border-b">
                <div className="h-1.5 w-10 rounded-full bg-muted" />
              </div>

              <IncidentFeed
                incidents={incidents}
                selectedIncidentId={selectedIncidentId}
                onSelectIncident={(i) => {
                  setSelectedIncidentId(i.id);
                  setMobileFeedOpen(false);
                }}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ================= INCIDENT DRAWER ================= */}
      <IncidentDrawer
        incidentId={selectedIncidentId}
        onClose={() => setSelectedIncidentId(null)}
      />
    </div>
  );
}
