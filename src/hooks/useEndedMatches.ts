import { useEffect, useState } from "react";
import { getFinishedMatches } from "@/apis/matches";
import {
  remainingBadge,
  toEndedMatch,
  type EndedMatch,
} from "@/features/home/endedMatches";

const REFRESH_MS = 60 * 1000;
const TIMEOUT_MS = 10_000;

export function useEndedMatches() {
  const [items, setItems] = useState<EndedMatch[]>();
  const [failed, setFailed] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const matches = await getFinishedMatches(
          AbortSignal.any([controller.signal, AbortSignal.timeout(TIMEOUT_MS)]),
        );
        if (controller.signal.aborted) return;
        setItems(matches.map(toEndedMatch));
        setNow(new Date());
        setFailed(false);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }

    void load();
    return () => controller.abort();
  }, [attempt]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), REFRESH_MS);

    // 화면을 떠난 사이 끝난 경기가 있을 수 있어 돌아오면 다시 조회한다.
    function handleVisibilityChange() {
      if (document.visibilityState !== "visible") return;
      setNow(new Date());
      setAttempt((count) => count + 1);
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  const matches = items?.filter(
    ({ resultConfirmAt }) => remainingBadge(resultConfirmAt, now) !== null,
  );

  function retry() {
    setFailed(false);
    setAttempt((count) => count + 1);
  }

  // 다시 조회하다 실패하면 보고 있던 목록을 그대로 둔다.
  return { matches, now, failed: failed && !items, retry };
}
