import { useEffect, useState } from "react";
import { getMyApplications } from "@/apis/applications";
import { getHostMatches } from "@/apis/hostMatches";
import {
  toPendingApplications,
  toScheduleMatches,
  type PendingApplication,
  type ScheduleMatch,
} from "@/features/match-schedule/schedule";

type ScheduleState =
  | { status: "loading" }
  | {
      status: "success";
      matches: ScheduleMatch[];
      pendingApplications: PendingApplication[];
    }
  | { status: "error" };

const loading: ScheduleState = { status: "loading" };

// 서버가 오늘 이후의 일정만 주므로 날짜가 바뀌면 다시 조회한다.
export function useMatchSchedule(today: string) {
  const [attempt, setAttempt] = useState(0);
  const key = `${today}/${attempt}`;
  const [result, setResult] = useState<{ key: string; state: ScheduleState }>();

  useEffect(() => {
    const controller = new AbortController();
    const signal = AbortSignal.any([
      controller.signal,
      AbortSignal.timeout(10_000),
    ]);

    // 하나만 보이면 일정이 없는 것으로 오해할 수 있어 둘 다 성공해야 보여 준다.
    Promise.all([getHostMatches(signal), getMyApplications(signal)]).then(
      ([hostMatches, applications]) => {
        if (controller.signal.aborted) return;
        setResult({
          key,
          state: {
            status: "success",
            matches: toScheduleMatches(hostMatches, applications),
            pendingApplications: toPendingApplications(applications),
          },
        });
      },
      () => {
        if (controller.signal.aborted) return;
        setResult({ key, state: { status: "error" } });
      },
    );

    return () => controller.abort();
  }, [key]);

  return {
    state: result?.key === key ? result.state : loading,
    retry: () => setAttempt((count) => count + 1),
  };
}
