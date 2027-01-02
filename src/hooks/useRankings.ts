import { useCallback, useEffect, useState } from "react";
import { getRankings } from "@/apis/rankings";
import type {
  RankingPeriod,
  RankingSort,
  Rankings,
} from "@/apis/rankings.types";

type RankingsState =
  { status: "loading" | "error" } | { status: "success"; rankings: Rankings };

export function useRankings(period: RankingPeriod, sort: RankingSort) {
  const [attempt, setAttempt] = useState(0);
  // 조건이 바뀌면 이전 조건의 결과는 보여 주지 않습니다.
  const key = `${period}:${sort}:${attempt}`;
  const [result, setResult] = useState<{ key: string; state: RankingsState }>();

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    getRankings(period, sort, signal)
      .then((rankings) => {
        if (!signal.aborted)
          setResult({ key, state: { status: "success", rankings } });
      })
      .catch(() => {
        if (!signal.aborted) setResult({ key, state: { status: "error" } });
      });

    return () => controller.abort();
  }, [period, sort, key]);

  const state: RankingsState =
    result?.key === key ? result.state : { status: "loading" };
  const retry = useCallback(() => setAttempt((count) => count + 1), []);

  return { state, retry };
}
