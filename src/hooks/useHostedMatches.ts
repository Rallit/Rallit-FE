import { useCallback, useEffect, useState } from "react";
import { getHostedMatches } from "@/apis/players";
import { toHomeMatch, type HomeMatch } from "@/features/home/matches";

type HostedMatchesState =
  { status: "loading" | "error" } | { status: "success"; matches: HomeMatch[] };

export function useHostedMatches(userId: number) {
  const [state, setState] = useState<HostedMatchesState>({ status: "loading" });

  useEffect(() => {
    if (state.status !== "loading") return;

    const controller = new AbortController();
    const { signal } = controller;

    getHostedMatches(userId, signal)
      .then((matches) => {
        if (!signal.aborted)
          setState({ status: "success", matches: matches.map(toHomeMatch) });
      })
      .catch(() => {
        if (!signal.aborted) setState({ status: "error" });
      });

    return () => controller.abort();
  }, [state.status, userId]);

  const retry = useCallback(() => setState({ status: "loading" }), []);

  return { state, retry };
}
