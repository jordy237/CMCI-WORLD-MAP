import { memo, useCallback, useEffect, useMemo } from "react";
import L from "leaflet";
import { CircleMarker, MapContainer, Marker, TileLayer, Tooltip, ZoomControl, useMap } from "react-leaflet";
import MarkerClusterGroup from "react-leaflet-cluster";
import type { PublicChurch } from "@shared/types";
import type { GeoPosition } from "@/hooks/useNearby";
import { useT } from "@/i18n";
import { churchIcon, clusterIcon } from "./markers";

/** Espace occupé par le panneau latéral (desktop) ou inférieur (mobile), en pixels. */
export type MapInsets = { left: number; bottom: number };

/** Ce que la carte doit cadrer : une assemblée, un ensemble, ou une position. */
export type MapFocus =
  | { kind: "point"; lat: number; lng: number; zoom?: number; key: string }
  | { kind: "bounds"; points: [number, number][]; key: string };

type Props = {
  churches: PublicChurch[];
  selectedSlug?: string;
  onSelect: (slug: string) => void;
  userPosition: GeoPosition | null;
  focus: MapFocus | null;
  insets: MapInsets;
};

function FocusController({ focus, insets }: { focus: MapFocus | null; insets: MapInsets }) {
  const map = useMap();
  useEffect(() => {
    if (!focus) return;
    const padding = {
      paddingTopLeft: L.point(insets.left + 32, 96),
      paddingBottomRight: L.point(32, insets.bottom + 32),
    };
    if (focus.kind === "point") {
      const p = L.latLng(focus.lat, focus.lng);
      map.flyToBounds(L.latLngBounds(p, p), { ...padding, maxZoom: focus.zoom ?? 14, duration: 0.8 });
    } else if (focus.points.length) {
      map.flyToBounds(L.latLngBounds(focus.points), { ...padding, maxZoom: 12, duration: 0.8 });
    }
    // Recadrer uniquement quand la cible change (clé), pas à chaque rendu.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus?.key]);
  return null;
}

function WorldMapInner({ churches, selectedSlug, onSelect, userPosition, focus, insets }: Props) {
  const t = useT();
  const renderMarker = useCallback(
    (ch: PublicChurch, selected: boolean) => (
      <Marker
        key={ch.slug}
        position={[ch.latitude, ch.longitude]}
        icon={churchIcon(selected, ch.locationPrecision === "approximate")}
        zIndexOffset={selected ? 1000 : 0}
        title={ch.name}
        alt={ch.name}
        keyboard
        eventHandlers={{ click: () => onSelect(ch.slug) }}
      >
        <Tooltip direction="top" offset={[0, -30]} opacity={1}>
          <strong>{ch.name}</strong>
          <br />
          {ch.city}, {ch.country.name}
        </Tooltip>
      </Marker>
    ),
    [onSelect],
  );

  // L'assemblée sélectionnée est affichée hors des regroupements pour rester toujours visible.
  const selected = churches.find((ch) => ch.slug === selectedSlug);
  const clustered = useMemo(
    () => churches.filter((ch) => ch.slug !== selectedSlug).map((ch) => renderMarker(ch, false)),
    [churches, selectedSlug, renderMarker],
  );

  return (
    <MapContainer
      center={[25, 10]}
      zoom={3}
      minZoom={2}
      maxBounds={[
        [-85, -400],
        [85, 400],
      ]}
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
      <MarkerClusterGroup
        chunkedLoading
        showCoverageOnHover={false}
        maxClusterRadius={50}
        spiderfyOnMaxZoom
        iconCreateFunction={clusterIcon}
      >
        {clustered}
      </MarkerClusterGroup>
      {selected && renderMarker(selected, true)}
      {userPosition && (
        <CircleMarker
          center={[userPosition.lat, userPosition.lng]}
          radius={8}
          pathOptions={{ color: "#fff", weight: 3, fillColor: "#2563eb", fillOpacity: 1 }}
        >
          <Tooltip direction="top" offset={[0, -8]}>
            {t.home.youAreHere}
          </Tooltip>
        </CircleMarker>
      )}
      <FocusController focus={focus} insets={insets} />
    </MapContainer>
  );
}

export const WorldMap = memo(WorldMapInner);
