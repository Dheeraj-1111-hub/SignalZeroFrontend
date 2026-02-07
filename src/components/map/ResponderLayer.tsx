import { useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";
import { socket } from "@/lib/socket";

interface Props {
  map: maplibregl.Map;
}

export function ResponderLayer({ map }: Props) {
  const markers = useRef<Record<string, maplibregl.Marker>>({});

  useEffect(() => {
    function onGpsUpdate(data: any) {
      const { responderId, lat, lng, role } = data;

      if (!markers.current[responderId]) {
        const el = document.createElement("div");
        el.style.width = "10px";
        el.style.height = "10px";
        el.style.borderRadius = "50%";

        el.style.background =
          role === "POLICE"
            ? "#2563eb"
            : role === "AMBULANCE"
            ? "#16a34a"
            : "#dc2626";

        markers.current[responderId] = new maplibregl.Marker(el)
          .setLngLat([lng, lat])
          .addTo(map);
      } else {
        markers.current[responderId].setLngLat([lng, lat]);
      }
    }

    socket.on("responder:gps:update", onGpsUpdate);

    return () => {
      socket.off("responder:gps:update", onGpsUpdate);
    };
  }, [map]);

  return null;
}
