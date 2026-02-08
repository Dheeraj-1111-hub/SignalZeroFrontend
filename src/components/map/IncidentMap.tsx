import { useEffect, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { Incident } from "@/types/incident";
import { socket } from "@/lib/socket";
import { MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  incidents: Incident[];
  selectedIncidentId: string | null;
  onSelectIncident: (incident: Incident) => void;
}

export function IncidentMap({
  incidents,
  selectedIncidentId,
  onSelectIncident,
}: Props) {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const map = useRef<maplibregl.Map | null>(null);

  const markers = useRef<Record<string, maplibregl.Marker>>({});
  const responderMarkers = useRef<Record<string, maplibregl.Marker>>({});

  const [followResponderId, setFollowResponderId] = useState<string | null>(null);

  const isMobile = window.innerWidth < 768;

  /* ================= MAP INIT ================= */
  useEffect(() => {
    if (!mapRef.current || map.current) return;

    map.current = new maplibregl.Map({
      container: mapRef.current,
      style:
        "https://api.maptiler.com/maps/streets/style.json?key=uMMBeMVXh3bwRMSnsPCu",
      center: [78.9629, 20.5937],
      zoom: isMobile ? 3.5 : 4,
    });

    map.current.addControl(new maplibregl.NavigationControl(), "top-right");
  }, []);

  /* ================= INCIDENT MARKERS ================= */
  useEffect(() => {
    if (!map.current) return;

    incidents.forEach((incident) => {
      if (markers.current[incident.id]) return;

      const el = document.createElement("div");
      el.className = cn(
        "rounded-full border-2 border-white shadow-md",
        incident.severity === "CRITICAL"
          ? "bg-red-600"
          : incident.severity === "HIGH"
          ? "bg-orange-500"
          : incident.severity === "MEDIUM"
          ? "bg-yellow-400"
          : "bg-green-500"
      );

      el.style.width = isMobile ? "16px" : "14px";
      el.style.height = isMobile ? "16px" : "14px";
      el.style.cursor = "pointer";

      el.onclick = () => {
        onSelectIncident(incident);
        flyToIncident(incident);
      };

      markers.current[incident.id] = new maplibregl.Marker(el)
        .setLngLat([incident.location.lng, incident.location.lat])
        .addTo(map.current!);
    });

    /* CLEANUP */
    Object.keys(markers.current).forEach((id) => {
      if (!incidents.find((i) => i.id === id)) {
        markers.current[id].remove();
        delete markers.current[id];
      }
    });
  }, [incidents]);

  /* ================= ALWAYS FLY (FIXED BUG) ================= */
  function flyToIncident(incident: Incident) {
    if (!map.current) return;

    map.current.stop(); // 🔥 CRITICAL FIX

    map.current.flyTo({
      center: [incident.location.lng, incident.location.lat],
      zoom: isMobile ? 15 : 14,
      speed: 1.1,
      curve: 1.4,
      essential: true,
    });
  }

  useEffect(() => {
    if (!selectedIncidentId || !map.current) return;

    const incident = incidents.find(i => i.id === selectedIncidentId);
    if (!incident) return;

    flyToIncident(incident);
  }, [selectedIncidentId]);

  /* ================= RESPONDER GPS ================= */
  useEffect(() => {
    if (!map.current) return;

    function onGps(data: any) {
      const { responderId, lat, lng, role } = data;

      if (!responderMarkers.current[responderId]) {
        const el = document.createElement("div");
        el.className = "rounded-full border-2 border-white shadow";
        el.style.width = "12px";
        el.style.height = "12px";
        el.style.cursor = "pointer";

        el.style.background =
          role === "POLICE"
            ? "#2563eb"
            : role === "AMBULANCE"
            ? "#16a34a"
            : "#dc2626";

        el.onclick = () => setFollowResponderId(responderId);

        responderMarkers.current[responderId] =
          new maplibregl.Marker(el)
            .setLngLat([lng, lat])
            .addTo(map.current!);
      } else {
        responderMarkers.current[responderId].setLngLat([lng, lat]);
      }

      if (followResponderId === responderId) {
        map.current!.flyTo({
          center: [lng, lat],
          zoom: 16,
          speed: 0.9,
          essential: true,
        });
      }
    }

    socket.on("responder:gps:update", onGps);
    return () => socket.off("responder:gps:update", onGps);
  }, [followResponderId]);

  /* ================= STOP FOLLOW ================= */
  useEffect(() => {
    if (!map.current) return;

    const stop = () => setFollowResponderId(null);
    map.current.on("dragstart", stop);
    map.current.on("zoomstart", stop);

    return () => {
      map.current?.off("dragstart", stop);
      map.current?.off("zoomstart", stop);
    };
  }, []);

  return (
    <div className="relative h-full w-full">
      {/* MAP */}
      <div ref={mapRef} className="absolute inset-0" />

      {/* MOBILE FAB */}
      {isMobile && (
        <button
          className="absolute bottom-6 right-4 z-10 flex items-center gap-2
                     bg-primary text-primary-foreground px-4 py-2 rounded-full
                     shadow-lg"
          onClick={() => {
            if (incidents[0]) {
              onSelectIncident(incidents[0]);
              flyToIncident(incidents[0]);
            }
          }}
        >
          <MapPin className="h-4 w-4" />
          Incidents
        </button>
      )}
    </div>
  );
}
