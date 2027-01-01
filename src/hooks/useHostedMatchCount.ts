import { useEffect, useState } from "react";
import { getHostedMatchCount } from "@/apis/players";

// 불러오는 중이면 undefined, 실패하면 null입니다.
export function useHostedMatchCount(userId: number) {
  const [count, setCount] = useState<number | null>();

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    getHostedMatchCount(userId, signal)
      .then((result) => {
        if (!signal.aborted) setCount(result);
      })
      .catch(() => {
        if (!signal.aborted) setCount(null);
      });

    return () => controller.abort();
  }, [userId]);

  return count;
}
