import { useEffect, useRef, useState } from "react";
import {
  addMatchGame,
  deleteMatchGame,
  getMatchResult,
  reportMatchResult,
  updateMatchGame,
} from "@/apis/matchResults";
import type {
  MatchGameInput,
  MatchResult,
  MatchReportInput,
} from "@/apis/matchResults.types";

const REFRESH_MS = 60 * 1000;
const TIMEOUT_MS = 10_000;

export function useMatchResult(matchId: number) {
  const [result, setResult] = useState<MatchResult>();
  const [error, setError] = useState<unknown>(null);
  const [now, setNow] = useState(() => Date.now());
  const [attempt, setAttempt] = useState(0);
  const loadRef = useRef<AbortController>(null);

  useEffect(() => {
    const controller = new AbortController();
    loadRef.current = controller;

    async function load() {
      try {
        const next = await getMatchResult(
          matchId,
          AbortSignal.any([controller.signal, AbortSignal.timeout(TIMEOUT_MS)]),
        );
        if (controller.signal.aborted) return;
        setResult(next);
        setNow(Date.now());
        setError(null);
      } catch (cause) {
        if (!controller.signal.aborted) setError(cause);
      }
    }

    void load();
    return () => controller.abort();
  }, [matchId, attempt]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), REFRESH_MS);

    // 다른 참가자가 고쳤을 수 있어 돌아오면 다시 조회한다.
    let refreshedAt = 0;
    function handleReturn() {
      if (document.visibilityState !== "visible") return;
      if (Date.now() - refreshedAt < 1000) return;
      refreshedAt = Date.now();
      setNow(Date.now());
      setAttempt((count) => count + 1);
    }

    window.addEventListener("focus", handleReturn);
    document.addEventListener("visibilitychange", handleReturn);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", handleReturn);
      document.removeEventListener("visibilitychange", handleReturn);
    };
  }, []);

  // 확정 시각이 되면 다시 조회해 확정 화면으로 바꾼다.
  const confirmAt = result?.status === "OPEN" ? result.resultConfirmAt : null;
  useEffect(() => {
    if (!confirmAt) return;
    const timeout = window.setTimeout(
      () => {
        setNow(Date.now());
        setAttempt((count) => count + 1);
      },
      Math.max(Date.parse(confirmAt) - Date.now(), 0),
    );
    return () => window.clearTimeout(timeout);
  }, [confirmAt]);

  function retry() {
    setError(null);
    setAttempt((count) => count + 1);
  }

  // 진행 중이던 조회가 바뀐 기록을 덮어쓰지 않게 취소한다.
  async function apply(request: Promise<MatchResult>) {
    const next = await request;
    loadRef.current?.abort();
    setResult(next);
  }

  const addGame = (input: MatchGameInput) =>
    apply(addMatchGame(matchId, input));
  const updateGame = (gameId: number, input: MatchGameInput) =>
    apply(updateMatchGame(matchId, gameId, input));
  const deleteGame = (gameId: number) =>
    apply(deleteMatchGame(matchId, gameId));

  const report = (input: MatchReportInput) =>
    apply(reportMatchResult(matchId, input));

  // 다시 조회하다 실패하면 보고 있던 화면을 그대로 둔다.
  return {
    result,
    error: result ? null : error,
    now,
    retry,
    addGame,
    updateGame,
    deleteGame,
    report,
  };
}
