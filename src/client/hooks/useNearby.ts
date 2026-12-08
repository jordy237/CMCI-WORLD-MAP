import { useCallback, useRef, useState } from "react";
import type { NearbyChurch } from "@shared/types";
import { api } from "@/lib/api";

export type GeoPosition = { lat: number; lng: number };

type State =
  | { status: "idle"; position: null; results: [] }
  | { status: "locating"; position: null; results: [] }
  | { status: "ready"; position: GeoPosition; results: NearbyChurch[] }
  | { status: "denied" | "unavailable" | "unsupported"; position: null; results: [] };

const IDLE: State = { status: "idle", position: null, results: [] };

/** « Autour de moi » : demande la position (avec autorisation) puis les assemblées proches. */
export function useNearby() {
  const [state, setState] = useState<State>(IDLE);
  const requestId = useRef(0);

  const locate = useCallback(() => {
    if (!("geolocation" in navigator)) {
      setState({ status: "unsupported", position: null, results: [] });
      return;
    }
    const id = ++requestId.current;
    setState({ status: "locating", position: null, results: [] });
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const position = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        try {
          const { data } = await api.nearby(position.lat, position.lng, 10);
          if (id === requestId.current) setState({ status: "ready", position, results: data });
        } catch {
          if (id === requestId.current) setState({ status: "unavailable", position: null, results: [] });
        }
      },
      (err) => {
        if (id !== requestId.current) return;
        setState({
          status: err.code === err.PERMISSION_DENIED ? "denied" : "unavailable",
          position: null,
          results: [],
        });
      },
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 5 * 60 * 1000 },
    );
  }, []);

  const reset = useCallback(() => {
    requestId.current++;
    setState(IDLE);
  }, []);

  return { ...state, locate, reset };
}
