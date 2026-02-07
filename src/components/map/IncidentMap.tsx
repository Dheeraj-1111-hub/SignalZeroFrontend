import { useEffect, useRef, useState } from "react";
import maplibregl, { Popup } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { Incident } from "@/types/incident";
import { socket } from "@/lib/socket";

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
  const mapInstance = useRef<maplibregl.Map | null>(null);

  const incidentMarkers = useRef<Record<string, maplibregl.Marker>>({});
  const incidentPopups = useRef<Record<string, Popup>>({});
  const responderMarkers = useRef<Record<string, maplibregl.Marker>>({});

  /* 🔥 FOLLOW STATE */
  const [followResponderId, setFollowResponderId] = useState<string | null>(
    null
  );

  /* =====================================================
     INIT MAP
     ===================================================== */
  useEffect(() => {
    if (!mapRef.current || mapInstance.current) return;

    mapInstance.current = new maplibregl.Map({
      container: mapRef.current,
      style:
        "https://api.maptiler.com/maps/streets/style.json?key=uMMBeMVXh3bwRMSnsPCu",
      center: [78.9629, 20.5937],
      zoom: 4,
    });

    mapInstance.current.addControl(new maplibregl.NavigationControl());
  }, []);

  /* =====================================================
     INCIDENT MARKERS
     ===================================================== */
  useEffect(() => {
    if (!mapInstance.current) return;

    incidents.forEach((incident) => {
      if (incidentMarkers.current[incident.id]) return;

      const el = document.createElement("div");
      el.style.width = "14px";
      el.style.height = "14px";
      el.style.borderRadius = "50%";
      el.style.cursor = "pointer";

      el.style.background =
        incident.severity === "CRITICAL"
          ? "#dc2626"
          : incident.severity === "HIGH"
          ? "#f97316"
          : incident.severity === "MEDIUM"
          ? "#eab308"
          : "#22c55e";

      el.onclick = () => onSelectIncident(incident);

      const marker = new maplibregl.Marker(el)
        .setLngLat([
          incident.location.lng,
          incident.location.lat,
        ])
        .addTo(mapInstance.current!);

      incidentMarkers.current[incident.id] = marker;
    });

    Object.keys(incidentMarkers.current).forEach((id) => {
      if (!incidents.find((i) => i.id === id)) {
        incidentMarkers.current[id].remove();
        delete incidentMarkers.current[id];
      }
    });
  }, [incidents]);

  /* =====================================================
     AUTO FLY TO INCIDENT
     ===================================================== */
  useEffect(() => {
    if (!mapInstance.current || !selectedIncidentId) return;

    const incident = incidents.find(
      (i) => i.id === selectedIncidentId
    );
    if (!incident) return;

    mapInstance.current.flyTo({
      center: [
        incident.location.lng,
        incident.location.lat,
      ],
      zoom: 14,
      speed: 1.2,
      curve: 1.4,
    });
  }, [selectedIncidentId]);

  /* =====================================================
     LIVE RESPONDER GPS + FOLLOW MODE
     ===================================================== */
  useEffect(() => {
    if (!mapInstance.current) return;

    function onResponderGps(data: any) {
      const { responderId, lat, lng, role } = data;

      /* CREATE MARKER IF NOT EXISTS */
      if (!responderMarkers.current[responderId]) {
        const el = document.createElement("div");
        el.style.width = "10px";
        el.style.height = "10px";
        el.style.borderRadius = "50%";
        el.style.border = "2px solid white";
        el.style.cursor = "pointer";

        el.style.background =
          role === "POLICE"
            ? "#2563eb"
            : role === "AMBULANCE"
            ? "#16a34a"
            : "#dc2626";

        el.onclick = () => {
          setFollowResponderId(responderId);
        };

        responderMarkers.current[responderId] =
          new maplibregl.Marker(el)
            .setLngLat([lng, lat])
            .addTo(mapInstance.current!);
      } else {
        responderMarkers.current[responderId].setLngLat([
          lng,
          lat,
        ]);
      }

      /* 🎥 FOLLOW CAMERA */
      if (followResponderId === responderId) {
        mapInstance.current.flyTo({
          center: [lng, lat],
          zoom: 16,
          speed: 0.8,
          curve: 1.6,
          essential: true,
        });
      }
    }

    socket.on("responder:gps:update", onResponderGps);

    return () => {
      socket.off("responder:gps:update", onResponderGps);
    };
  }, [followResponderId]);

  /* =====================================================
     EXIT FOLLOW MODE ON USER MOVE
     ===================================================== */
  useEffect(() => {
    if (!mapInstance.current) return;

    function stopFollow() {
      setFollowResponderId(null);
    }

    mapInstance.current.on("dragstart", stopFollow);
    mapInstance.current.on("zoomstart", stopFollow);

    return () => {
      mapInstance.current?.off("dragstart", stopFollow);
      mapInstance.current?.off("zoomstart", stopFollow);
    };
  }, []);

  return <div ref={mapRef} className="absolute inset-0" />;
}
