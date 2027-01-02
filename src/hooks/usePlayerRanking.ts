import { useCallback, useEffect, useState } from "react";
import { getPlayerRanking } from "@/apis/rankings";
import type { PlayerRanking, RankingPeriod } from "@/apis/rankings.types";

type PlayerRankingState =
  | { status: "loading" | "error" }
  | { status: "success"; ranking: PlayerRanking };

export function usePlayerRanking(userId: number | "me", period: RankingPeriod) {
  const [attempt, setAttempt] = useState(0);
  const key = `${userId}:${period}:${attempt}`;
  const [result, setResult] = useState<{
    key: string;
    state: PlayerRankingState;
  }>();

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    getPlayerRanking(userId, period, signal)
      .then((ranking) => {
        if (!signal.aborted)
          setResult({ key, state: { status: "success", ranking } });
      })
      .catch(() => {
        if (!signal.aborted) setResult({ key, state: { status: "error" } });
      });

    return () => controller.abort();
  }, [userId, period, key]);

  const state: PlayerRankingState =
    result?.key === key ? result.state : { status: "loading" };
  const retry = useCallback(() => setAttempt((count) => count + 1), []);

  return { state, retry };
}
