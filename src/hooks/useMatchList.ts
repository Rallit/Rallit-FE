import { useEffect, useState } from "react";
import { getMatches } from "@/apis/matches";
import type { MatchListPage } from "@/apis/matches.types";
import { toHomeMatch, type HomeMatch } from "@/features/home/matches";
import { authMode } from "@/platform/authConfig.web";

type HomeMatchPage = Omit<MatchListPage, "items"> & { items: HomeMatch[] };

export function useMatchList(suppliedMatches?: readonly HomeMatch[]) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{
    attempt: number;
    data: HomeMatchPage | null;
  }>();
  const enabled = suppliedMatches === undefined;

  useEffect(() => {
    if (!enabled) return;

    const controller = new AbortController();
    const { signal } = controller;

    async function load() {
      try {
        const page =
          import.meta.env.DEV && authMode === "mock"
            ? (await import("@/mocks/matches")).mockMatchListPage
            : await getMatches({ page: 0, size: 20 }, signal);
        if (signal.aborted) return;

        setResult({
          attempt,
          data: { ...page, items: page.items.map(toHomeMatch) },
        });
      } catch {
        if (!signal.aborted) setResult({ attempt, data: null });
      }
    }

    void load();
    return () => controller.abort();
  }, [attempt, enabled]);

  const data = enabled && result?.attempt === attempt ? result.data : undefined;
  const matches = suppliedMatches ?? (data === null ? null : data?.items);

  function retry() {
    if (data === null) setAttempt(attempt + 1);
  }

  return { matches, retry, page: data?.page, hasNext: data?.hasNext };
}
