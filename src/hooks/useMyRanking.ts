import { useCallback, useEffect, useState } from "react";
import { getMyRanking } from "@/apis/rankings";
import type { MyRanking, RankingPeriod } from "@/apis/rankings.types";

type MyRankingState =
  { status: "loading" | "error" } | { status: "success"; ranking: MyRanking };

export function useMyRanking(period: RankingPeriod) {
  const [attempt, setAttempt] = useState(0);
  const key = `${period}:${attempt}`;
  const [result, setResult] = useState<{
    key: string;
    state: MyRankingState;
  }>();

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    getMyRanking(period, signal)
      .then((ranking) => {
        if (!signal.aborted)
          setResult({ key, state: { status: "success", ranking } });
      })
      .catch(() => {
        if (!signal.aborted) setResult({ key, state: { status: "error" } });
      });

    return () => controller.abort();
  }, [period, key]);

  const state: MyRankingState =
    result?.key === key ? result.state : { status: "loading" };
  const retry = useCallback(() => setAttempt((count) => count + 1), []);

  return { state, retry };
}
