import { useCallback, useEffect, useState } from "react";
import { getPastMatches } from "@/apis/matches";
import type { PastMatch, PastMatchFilter } from "@/apis/matches.types";

type PastMatchesState = {
  items: PastMatch[];
  // 첫 페이지를 받기 전에는 undefined입니다.
  totalCount?: number;
  nextPage: number;
  hasNext: boolean;
  status: "loading" | "success" | "error";
};

// 필터를 바꿀 때는 이전 목록이 남지 않도록 사용하는 컴포넌트의 key도 바꿉니다.
export function usePastMatches(filter: PastMatchFilter, pageSize: number) {
  const [state, setState] = useState<PastMatchesState>({
    items: [],
    nextPage: 0,
    hasNext: false,
    status: "loading",
  });

  useEffect(() => {
    if (state.status !== "loading") return;

    const controller = new AbortController();
    const { signal } = controller;

    async function load() {
      try {
        const result = await getPastMatches(
          filter,
          state.nextPage,
          pageSize,
          signal,
        );
        if (signal.aborted) return;

        // 조회하는 사이 지난 매치가 늘면 다음 페이지에 같은 매치가 다시 올 수 있습니다.
        const ids = new Set(state.items.map(({ match }) => match.matchId));
        setState({
          items: [
            ...state.items,
            ...result.items.filter(({ match }) => !ids.has(match.matchId)),
          ],
          totalCount: result.totalElements,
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
  }, [state, filter, pageSize]);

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
    matches: state.items,
    totalCount: state.totalCount,
    hasNext: state.hasNext,
    status: state.status,
    loadMore,
  };
}
