import { useCallback, useEffect, useState } from "react";
import type { PublicChurch } from "@shared/types";
import { api } from "@/lib/api";

type State =
  | { status: "loading"; churches: PublicChurch[] }
  | { status: "ready"; churches: PublicChurch[] }
  | { status: "error"; churches: PublicChurch[] };

/** Charge une fois la liste des assemblées actives (recherche ensuite instantanée). */
export function useChurches() {
  const [state, setState] = useState<State>({ status: "loading", churches: [] });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const ctrl = new AbortController();
    api
      .listChurches(ctrl.signal)
      .then(({ data }) => setState({ status: "ready", churches: data }))
      .catch((err: unknown) => {
        if (!ctrl.signal.aborted) {
          console.error(err);
          setState((s) => ({ status: "error", churches: s.churches }));
        }
      });
    return () => ctrl.abort();
  }, [attempt]);

  const retry = useCallback(() => {
    setState((s) => ({ status: "loading", churches: s.churches }));
    setAttempt((a) => a + 1);
  }, []);

  return { ...state, retry };
}
