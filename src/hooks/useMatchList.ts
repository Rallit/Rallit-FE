import { useEffect, useState } from "react";
import { ApiError } from "@/apis/client";
import { getMatches } from "@/apis/matches";
import type { MatchListPage } from "@/apis/matches.types";
import { toHomeMatch, type HomeMatch } from "@/features/home/matches";
import { authMode } from "@/platform/authConfig.web";

const MAX_PAGE = 10000;

type ListState = {
  items: HomeMatch[];
  page: number | null;
  hasNext: boolean;
  status: "loading" | "success" | "error" | "outOfRange";
};

function initialState(): ListState {
  return { items: [], page: null, hasNext: false, status: "loading" };
}

function appendMatches(current: HomeMatch[], page: MatchListPage) {
  const ids = new Set(current.map(({ id }) => id));
  const items = [...current];
  for (const match of page.items) {
    const id = String(match.matchId);
    if (ids.has(id)) continue;
    ids.add(id);
    items.push(toHomeMatch(match));
  }
  return items;
}

export function useMatchList(suppliedMatches?: readonly HomeMatch[]) {
  const enabled = suppliedMatches === undefined;
  const [state, setState] = useState<ListState | null>(() =>
    enabled ? initialState() : null,
  );

  // 주입 데이터와 서버 목록을 전환할 때 이전 페이지를 이어받지 않는다.
  if (!enabled && state) setState(null);
  if (enabled && !state) setState(initialState());

  useEffect(() => {
    if (!state || state.status !== "loading") return;

    const controller = new AbortController();
    const { signal } = controller;
    const request = state;

    async function load() {
      try {
        const page = request.page === null ? 0 : request.page + 1;
        const result =
          import.meta.env.DEV && authMode === "mock"
            ? (await import("@/mocks/matches")).mockMatchListPage
            : await getMatches({ page, size: 20 }, signal);
        if (signal.aborted) return;

        const items = appendMatches(request.items, result);
        setState((current) =>
          current === request
            ? {
                items,
                page: result.page,
                hasNext: result.hasNext,
                status:
                  result.hasNext && result.page >= MAX_PAGE
                    ? "outOfRange"
                    : "success",
              }
            : current,
        );
      } catch (error) {
        if (signal.aborted) return;
        const outOfRange =
          request.page !== null &&
          error instanceof ApiError &&
          error.code === "MATCH_PAGE_OUT_OF_RANGE";
        setState((current) =>
          current === request
            ? { ...current, status: outOfRange ? "outOfRange" : "error" }
            : current,
        );
      }
    }

    void load();
    return () => controller.abort();
  }, [state]);

  function loadPage() {
    setState((current) => {
      if (!current || current !== state) return current;
      const canLoadMore =
        current.status === "success" &&
        current.hasNext &&
        current.items.length > 0;
      if (!canLoadMore && current.status !== "error") return current;
      return { ...current, status: "loading" };
    });
  }

  function refresh() {
    setState((current) =>
      current === state && current?.status === "outOfRange"
        ? initialState()
        : current,
    );
  }

  const matches =
    suppliedMatches ??
    (state?.page != null
      ? state.items
      : state?.status === "error"
        ? null
        : undefined);

  return {
    matches,
    page: state?.page,
    hasNext: state?.hasNext,
    status: state?.status,
    loadPage,
    refresh,
  };
}
