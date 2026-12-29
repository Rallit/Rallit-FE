import { useCallback, useEffect, useRef, useState } from "react";
import { cancelApplication, getApplicationDetail } from "@/apis/applications";
import type { ApplicationDetail } from "@/apis/applications.types";
import { ApiError } from "@/apis/client";

const MINUTE_MS = 60 * 1000;

type LoadState =
  | { status: "loading" }
  | { status: "success"; data: ApplicationDetail; now: number }
  | { status: "error"; error: unknown };

type CancelResult = { ok: true } | { ok: false; error: unknown };

export function useApplicationDetail(applicationId: number) {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const requestRef = useRef<AbortController>(null);
  const [canceling, setCanceling] = useState(false);
  const cancelingRef = useRef(false);

  // 화면을 유지한 채 다시 조회할 때는 실패해도 보던 내용을 둔다.
  const load = useCallback(() => {
    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;

    getApplicationDetail(
      applicationId,
      AbortSignal.any([controller.signal, AbortSignal.timeout(10_000)]),
    ).then(
      (data) => {
        if (!controller.signal.aborted) {
          setState({ status: "success", data, now: Date.now() });
        }
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        setState((current) =>
          current.status === "success" ? current : { status: "error", error },
        );
      },
    );
  }, [applicationId]);

  useEffect(() => {
    load();
    return () => requestRef.current?.abort();
  }, [load]);

  // 호스트 수락과 입금 확인은 화면 밖에서 일어나 돌아오면 다시 조회한다.
  useEffect(() => {
    // 두 이벤트가 겹치면 한 번만 조회한다.
    let refreshedAt = 0;
    function handleReturn() {
      if (document.visibilityState !== "visible") return;
      if (Date.now() - refreshedAt < 1000) return;
      refreshedAt = Date.now();
      load();
    }

    window.addEventListener("focus", handleReturn);
    document.addEventListener("visibilitychange", handleReturn);
    return () => {
      window.removeEventListener("focus", handleReturn);
      document.removeEventListener("visibilitychange", handleReturn);
    };
  }, [load]);

  const dueAt =
    state.status === "success" && state.data.status === "PAYMENT_PENDING"
      ? state.data.payment?.paymentDueAt
      : undefined;
  const now = state.status === "success" ? state.now : 0;

  // 남은 시간을 분 단위로 갱신하고, 기한이 지나면 만료됐는지 다시 조회한다.
  useEffect(() => {
    if (!dueAt) return;
    const remaining = Date.parse(dueAt) - now;
    const delay =
      remaining > 0 ? remaining % MINUTE_MS || MINUTE_MS : MINUTE_MS;
    const timer = window.setTimeout(() => {
      setState((current) =>
        current.status === "success"
          ? { ...current, now: Date.now() }
          : current,
      );
      if (Date.now() >= Date.parse(dueAt)) load();
    }, delay);
    return () => window.clearTimeout(timer);
  }, [dueAt, now, load]);

  const startsAt =
    state.status === "success" ? state.data.match.startsAt : undefined;

  // 화면을 켜 둔 채 경기가 시작돼도 취소 버튼이 남지 않게 시각을 갱신한다.
  useEffect(() => {
    if (!startsAt) return;
    const remaining = Date.parse(startsAt) - now;
    if (remaining <= 0) return;
    const timer = window.setTimeout(
      () => {
        setState((current) =>
          current.status === "success"
            ? { ...current, now: Date.now() }
            : current,
        );
      },
      Math.min(remaining, MINUTE_MS),
    );
    return () => window.clearTimeout(timer);
  }, [startsAt, now]);

  function retry() {
    setState({ status: "loading" });
    load();
  }

  async function cancel(): Promise<CancelResult | null> {
    if (cancelingRef.current) return null;
    cancelingRef.current = true;
    setCanceling(true);

    let result: CancelResult = { ok: true };
    try {
      // 서버는 입금 뒤의 취소도 받지만 환불 기록이 남지 않아, 직전 상태를 다시 확인한다.
      const { status } = await getApplicationDetail(
        applicationId,
        AbortSignal.timeout(10_000),
      );
      if (status === "PAYMENT_REPORTED" || status === "CONFIRMED") {
        throw new ApiError("api", "지금 상태에서는 취소할 수 없습니다.", {
          code: "APPLICATION_NOT_CANCELABLE",
        });
      }
      await cancelApplication(applicationId);
    } catch (error) {
      result = { ok: false, error };
      // 그사이 상태가 바뀌었을 수 있어 다시 조회한다.
      load();
    }
    cancelingRef.current = false;
    setCanceling(false);
    return result;
  }

  return { state, canceling, retry, refresh: load, cancel };
}
