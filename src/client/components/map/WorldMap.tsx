import { MapContainer, TileLayer, ZoomControl } from "react-leaflet";

// Carte mondiale (Leaflet + tuiles OpenStreetMap).
// Marqueurs, regroupement et géolocalisation arrivent en phase 3.
export function WorldMap() {
  return (
    <MapContainer
      center={[20, 10]}
      zoom={2}
      minZoom={2}
      worldCopyJump
      zoomControl={false}
      className="h-full w-full"
      aria-label="Carte mondiale des assemblées"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
      />
      <ZoomControl position="bottomright" />
    </MapContainer>
  );
}
