import { useCallback, useEffect, useState } from "react";
import { getPlayers } from "@/apis/players";
import type { Player, PlayerFilter } from "@/apis/players.types";

type PlayersState = {
  filterKey: string;
  items: Player[];
  nextPage: number;
  hasNext: boolean;
  status: "loading" | "success" | "error";
};

function initialState(filterKey: string): PlayersState {
  return {
    filterKey,
    items: [],
    nextPage: 0,
    hasNext: false,
    status: "loading",
  };
}

export function usePlayers(filter: PlayerFilter) {
  const filterKey = JSON.stringify(filter);
  const [state, setState] = useState(() => initialState(filterKey));

  // 필터가 바뀌면 이전 목록을 비우고 첫 페이지부터 다시 조회합니다.
  if (state.filterKey !== filterKey) setState(initialState(filterKey));

  useEffect(() => {
    if (state.status !== "loading") return;

    const controller = new AbortController();
    const { signal } = controller;

    async function load() {
      try {
        const result = await getPlayers(
          JSON.parse(state.filterKey) as PlayerFilter,
          state.nextPage,
          signal,
        );
        if (signal.aborted) return;

        // 조회하는 사이 새 회원이 가입하면 다음 페이지에 같은 사람이 다시 올 수 있습니다.
        const ids = new Set(state.items.map(({ userId }) => userId));
        setState({
          ...state,
          items: [
            ...state.items,
            ...result.items.filter(({ userId }) => !ids.has(userId)),
          ],
          nextPage: state.nextPage + 1,
          hasNext: result.hasNext,
          status: "success",
        });
      } catch {
        if (!signal.aborted) setState({ ...state, status: "error" });
      }
    }

    void load();
    return () => controller.abort();
  }, [state]);

  // 다음 페이지를 조회하거나, 실패한 조회를 다시 시도합니다.
  const loadMore = useCallback(() => {
    setState((current) =>
      current.status === "error" ||
      (current.status === "success" && current.hasNext)
        ? { ...current, status: "loading" }
        : current,
    );
  }, []);

  return {
    players: state.items,
    hasNext: state.hasNext,
    status: state.status,
    loadMore,
  };
}
