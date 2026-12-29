import { useCallback, useEffect, useState } from "react";
import { getReceivedProposals } from "@/apis/proposals";
import type { ReceivedProposal } from "@/apis/proposals.types";

const REFRESH_MS = 60 * 1000;

export function useReceivedProposals() {
  const [status, setStatus] = useState<"loading" | "success" | "error">(
    "loading",
  );
  const [proposals, setProposals] = useState<ReceivedProposal[]>([]);
  // 남은 시간을 계산하는 기준 시각입니다.
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (status !== "loading") return;

    const controller = new AbortController();
    const { signal } = controller;

    getReceivedProposals(signal)
      .then((result) => {
        if (signal.aborted) return;
        setProposals(result);
        setNow(Date.now());
        setStatus("success");
      })
      .catch(() => {
        if (!signal.aborted) setStatus("error");
      });

    return () => controller.abort();
  }, [status]);

  // 화면을 열어 둔 동안에도 남은 시간이 줄어들게 합니다.
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), REFRESH_MS);
    return () => window.clearInterval(timer);
  }, []);

  const retry = useCallback(() => setStatus("loading"), []);

  return {
    status,
    // 답장 기한이 지난 제안은 목록에서 뺍니다.
    proposals: proposals.filter(
      ({ replyDueAt }) => Date.parse(replyDueAt) > now,
    ),
    now,
    retry,
  };
}
