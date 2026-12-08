/// <reference types="leaflet.markercluster" />
import L from "leaflet";

// Icônes en SVG intégré : aucune image externe, rendu net sur écrans haute densité.

// Position exacte : pastille pleine. Position approximative (ville seulement) : pastille claire.
const pin = (selected: boolean, approximate: boolean) => `
<svg width="${selected ? 38 : 30}" height="${selected ? 48 : 38}" viewBox="0 0 30 38" aria-hidden="true">
  <path d="M15 37c0 0 13-12.6 13-22A13 13 0 0 0 2 15c0 9.4 13 22 13 22z"
        fill="${approximate && !selected ? "#5f9c86" : selected ? "#0b4d3a" : "#13694f"}" stroke="#fff" stroke-width="2"/>
  <circle cx="15" cy="15" r="5" fill="#fff"/>
</svg>`;

const iconCache = new Map<string, L.DivIcon>();

export function churchIcon(selected = false, approximate = false): L.DivIcon {
  const key = `${selected}|${approximate}`;
  let icon = iconCache.get(key);
  if (!icon) {
    const [w, h] = selected ? [38, 48] : [30, 38];
    icon = L.divIcon({
      html: pin(selected, approximate),
      className: "cmci-pin",
      iconSize: [w, h],
      iconAnchor: [w / 2, h - 1],
      popupAnchor: [0, -h + 4],
    });
    iconCache.set(key, icon);
  }
  return icon;
}

export function clusterIcon(cluster: L.MarkerCluster): L.DivIcon {
  const count = cluster.getChildCount();
  const size = count < 10 ? 36 : count < 100 ? 42 : 50;
  return L.divIcon({
    html: `<span>${count}</span>`,
    className: "cmci-cluster",
    iconSize: [size, size],
  });
}
