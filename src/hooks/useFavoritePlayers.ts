import { useCallback, useEffect, useState } from "react";
import { getFavoritePlayers } from "@/apis/players";
import type { FavoritePlayer } from "@/apis/players.types";

type FavoritePlayersState =
  | { status: "loading" | "error" }
  | { status: "success"; players: FavoritePlayer[] };

export function useFavoritePlayers() {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<FavoritePlayersState>({
    status: "loading",
  });

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    getFavoritePlayers(signal)
      .then((players) => {
        if (!signal.aborted) setState({ status: "success", players });
      })
      .catch(() => {
        if (!signal.aborted) setState({ status: "error" });
      });

    return () => controller.abort();
  }, [attempt]);

  const retry = useCallback(() => {
    setState({ status: "loading" });
    setAttempt((count) => count + 1);
  }, []);

  return { state, retry };
}
