import { useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix default marker icons
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

interface RouteMapProps {
  origin: [number, number] | null;
  destination: [number, number] | null;
  originName?: string;
  destinationName?: string;
}

function FitBounds({ origin, destination }: { origin: [number, number] | null; destination: [number, number] | null }) {
  const map = useMap();

  useEffect(() => {
    if (origin && destination) {
      const bounds = L.latLngBounds([origin, destination]);
      map.fitBounds(bounds, { padding: [50, 50] });
    } else if (origin) {
      map.setView(origin, 12);
    } else if (destination) {
      map.setView(destination, 12);
    }
  }, [origin, destination, map]);

  return null;
}

const RouteMap = ({ origin, destination, originName, destinationName }: RouteMapProps) => {
  const indonesiaCenter: [number, number] = [-2.5, 118.0];
  const indonesiaBounds: [[number, number], [number, number]] = [
    [-11.0, 95.0],
    [6.0, 141.0],
  ];

  return (
    <div className="w-full h-[300px] rounded-lg overflow-hidden border border-border shadow-md">
      <MapContainer
        center={indonesiaCenter}
        zoom={5}
        minZoom={4}
        maxBounds={indonesiaBounds}
        maxBoundsViscosity={0.8}
        style={{ height: "100%", width: "100%" }}
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {origin && (
          <Marker position={origin}>
            <Popup>{originName || "Titik Asal"}</Popup>
          </Marker>
        )}
        {destination && (
          <Marker position={destination}>
            <Popup>{destinationName || "Titik Tujuan"}</Popup>
          </Marker>
        )}
        <FitBounds origin={origin} destination={destination} />
      </MapContainer>
    </div>
  );
};

export default RouteMap;
