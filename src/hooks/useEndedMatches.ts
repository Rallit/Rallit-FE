import { useEffect, useState } from "react";
import { remainingBadge, type EndedMatch } from "@/features/home/endedMatches";
import { authMode } from "@/platform/authConfig.web";

const REFRESH_MS = 60 * 1000;

type EndedState = {
  items: EndedMatch[] | undefined;
  now: Date;
};

// 종료 매치 API가 아직 없어 목 모드 외에는 빈 목록이다.
export function useEndedMatches() {
  const [{ items, now }, setState] = useState<EndedState>(() => ({
    items: import.meta.env.DEV && authMode === "mock" ? undefined : [],
    now: new Date(),
  }));

  useEffect(() => {
    if (!(import.meta.env.DEV && authMode === "mock")) return;

    let cancelled = false;
    void import("@/mocks/endedMatches").then(({ createMockEndedMatches }) => {
      if (cancelled) return;
      const loadedAt = new Date();
      setState({ items: createMockEndedMatches(loadedAt), now: loadedAt });
    });

    const timer = window.setInterval(() => {
      setState((current) => ({ ...current, now: new Date() }));
    }, REFRESH_MS);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, []);

  const matches = items?.filter(
    ({ resultDeadlineAt }) => remainingBadge(resultDeadlineAt, now) !== null,
  );

  return { matches, now };
}
