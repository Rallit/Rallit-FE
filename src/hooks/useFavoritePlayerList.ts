import { useCallback, useEffect, useRef, useState } from "react";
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
  // 해제한 회원을 뺀 목록은 최신이라 다시 불러오지 못해도 그대로 둡니다.
  const keepOnFailure = useRef(false);

  useEffect(() => {
    if (paused) {
      // 프로필에서 하트를 바꿀 수 있어 앞서 불러온 목록은 믿을 수 없습니다.
      keepOnFailure.current = false;
      return;
    }
    const controller = new AbortController();
    const { signal } = controller;

    getAllFavoritePlayers(signal)
      .then((players) => {
        if (!signal.aborted) setState({ status: "success", players });
      })
      .catch(() => {
        if (signal.aborted) return;
        setState((current) =>
          current.status === "success" && keepOnFailure.current
            ? current
            : { status: "error" },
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
    keepOnFailure.current = true;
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
