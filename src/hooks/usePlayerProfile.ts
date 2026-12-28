import { useCallback, useEffect, useState } from "react";
import { getPlayerProfile } from "@/apis/players";
import type { PlayerProfile } from "@/apis/players.types";

type PlayerProfileState =
  | { status: "loading" | "error" }
  | { status: "success"; profile: PlayerProfile };

export function usePlayerProfile(userId: number) {
  const [state, setState] = useState<PlayerProfileState>({ status: "loading" });
  
  useEffect(() => {
    if (state.status !== "loading") return;

    const controller = new AbortController();
    const { signal } = controller;

    getPlayerProfile(userId, signal)
      .then((profile) => {
        if (!signal.aborted) setState({ status: "success", profile });
      })
      .catch(() => {
        if (!signal.aborted) setState({ status: "error" });
      });

    return () => controller.abort();
  }, [state.status, userId]);

  const retry = useCallback(() => setState({ status: "loading" }), []);

  return { state, retry };
}
