import { useEffect, useState } from "react";

export type ScheduleQueryState<T> =
  { status: "loading" } | { status: "success"; data: T } | { status: "error" };

const loading = { status: "loading" } as const;

// 서버가 오늘 기준의 목록을 주므로 날짜가 바뀌면 다시 조회한다.
// load는 렌더마다 새로 만들지 않는 함수를 넘긴다.
export function useScheduleQuery<T>(
  today: string,
  load: (signal: AbortSignal) => Promise<T>,
) {
  const [attempt, setAttempt] = useState(0);
  const key = `${today}/${attempt}`;
  const [result, setResult] = useState<{
    key: string;
    state: ScheduleQueryState<T>;
  }>();

  useEffect(() => {
    const controller = new AbortController();
    const signal = AbortSignal.any([
      controller.signal,
      AbortSignal.timeout(10_000),
    ]);

    load(signal).then(
      (data) => {
        if (controller.signal.aborted) return;
        setResult({ key, state: { status: "success", data } });
      },
      () => {
        if (controller.signal.aborted) return;
        setResult({ key, state: { status: "error" } });
      },
    );

    return () => controller.abort();
  }, [key, load]);

  return {
    state: result?.key === key ? result.state : loading,
    retry: () => setAttempt((count) => count + 1),
  };
}
