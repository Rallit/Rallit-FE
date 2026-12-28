import { useEffect, useRef, useState } from "react";
import { getHostMatch, hostMatchTimeout } from "@/apis/hostMatches";
import type { HostMatchManage } from "@/apis/hostMatches.types";

type LoadState =
  | { status: "loading" }
  | {
      status: "success";
      data: HostMatchManage;
      recruitmentClosed: boolean;
      started: boolean;
    }
  | { status: "error"; error: unknown };

type ActionResult = { ok: true } | { ok: false; error: unknown };

function toSuccess(data: HostMatchManage): LoadState {
  return {
    status: "success",
    data,
    recruitmentClosed: Date.parse(data.match.recruitmentDeadline) <= Date.now(),
    started: Date.parse(data.match.startsAt) <= Date.now(),
  };
}

export function useHostMatch(matchId: number) {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [processing, setProcessing] = useState(false);
  const processingRef = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    getHostMatch(matchId, controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) setState(toSuccess(data));
      },
      (error: unknown) => {
        if (!controller.signal.aborted) setState({ status: "error", error });
      },
    );
    return () => controller.abort();
  }, [matchId, attempt]);

  function retry() {
    setState({ status: "loading" });
    setAttempt((count) => count + 1);
  }

  async function run(
    request: () => Promise<void>,
  ): Promise<ActionResult | null> {
    if (processingRef.current) return null;
    processingRef.current = true;
    setProcessing(true);

    let result: ActionResult = { ok: true };
    try {
      await request();
    } catch (error) {
      result = { ok: false, error };
    }

    // 실패로 보여도 서버에는 반영됐을 수 있어 항상 다시 조회한다.
    try {
      setState(toSuccess(await getHostMatch(matchId, hostMatchTimeout())));
    } catch (error) {
      if (result.ok) setState({ status: "error", error });
    }
    processingRef.current = false;
    setProcessing(false);
    return result;
  }

  return { state, processing, retry, run };
}
