import { useEffect, useState } from "react";
import type { PublicChurchDetail } from "@shared/types";
import { api } from "@/lib/api";

type State =
  | { status: "idle" | "loading" | "notFound" | "error"; church: null }
  | { status: "ready"; church: PublicChurchDetail };

export function useChurchDetail(slug: string | undefined) {
  const [state, setState] = useState<State>({ status: "idle", church: null });

  useEffect(() => {
    if (!slug) {
      setState({ status: "idle", church: null });
      return;
    }
    const ctrl = new AbortController();
    setState({ status: "loading", church: null });
    api
      .getChurch(slug, ctrl.signal)
      .then(({ data }) => setState({ status: "ready", church: data }))
      .catch((err: { status?: number }) => {
        if (ctrl.signal.aborted) return;
        setState({ status: err.status === 404 ? "notFound" : "error", church: null });
      });
    return () => ctrl.abort();
  }, [slug]);

  return state;
}
