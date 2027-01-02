import { useCallback, useEffect, useState } from "react";
import { getAllFavoritePlayers } from "@/apis/players";
import type { FavoritePlayer } from "@/apis/players.types";

type FavoritePlayerListState =
  | { status: "loading" | "error" }
  | { status: "success"; players: FavoritePlayer[] };

// paused가 풀릴 때마다 다시 불러오고, 그동안은 앞서 불러온 목록을 보여 줍니다.
export function useFavoritePlayerList(paused: boolean) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<FavoritePlayerListState>({
    status: "loading",
  });

  useEffect(() => {
    if (paused) return;
    const controller = new AbortController();
    const { signal } = controller;

    getAllFavoritePlayers(signal)
      .then((players) => {
        if (!signal.aborted) setState({ status: "success", players });
      })
      .catch(() => {
        if (signal.aborted) return;
        // 이미 보여 준 목록이 있으면 그대로 둡니다.
        setState((current) =>
          current.status === "success" ? current : { status: "error" },
        );
      });

    return () => controller.abort();
  }, [attempt, paused]);

  const retry = useCallback(() => {
    setState({ status: "loading" });
    setAttempt((count) => count + 1);
  }, []);

  // 해제한 회원을 목록에서 빼고 바뀐 순위를 다시 불러옵니다.
  const remove = useCallback((userIds: number[]) => {
    setState((current) =>
      current.status === "success"
        ? {
            status: "success",
            players: current.players.filter(
              ({ userId }) => !userIds.includes(userId),
            ),
          }
        : current,
    );
    setAttempt((count) => count + 1);
  }, []);

  return { state, retry, remove };
}
