import { useCallback, useEffect, useRef, useState } from "react";
import { useOutletContext } from "react-router";
import { ApiError } from "@/apis/client";
import {
  acceptProposal,
  cancelProposalRejection,
  findReceivedProposal,
  getReceivedProposals,
  rejectProposal,
} from "@/apis/proposals";
import type { ReceivedProposal } from "@/apis/proposals.types";
import {
  getEndedProposalCopy,
  getReplyErrorCopy,
} from "@/features/players/proposal";

const REFRESH_MS = 60 * 1000;

// 임시 문구: 거절을 되돌릴 수 없을 때 씁니다.
const ENDED_MESSAGE = "더 이상 답할 수 없는 제안이에요";
const FAILED_MESSAGE = "처리하지 못했어요. 다시 시도해주세요";

// 다시 시도해도 답할 수 없는 제안의 오류입니다.
function isEnded(error: unknown) {
  return (
    error instanceof ApiError && (error.status === 404 || error.status === 409)
  );
}

type ReplyResult<T> =
  | { status: "done"; value: T }
  | { status: "ended"; error: unknown }
  | { status: "failed" | "ignored" };

export function useReceivedProposals() {
  const [status, setStatus] = useState<"loading" | "success" | "error">(
    "loading",
  );
  const [proposals, setProposals] = useState<ReceivedProposal[]>([]);
  // 남은 시간을 계산하는 기준 시각입니다.
  const [now, setNow] = useState(() => Date.now());
  // 스낵바에서 되돌릴 수 있는, 마지막으로 거절한 제안입니다.
  const [rejected, setRejected] = useState<ReceivedProposal | null>(null);
  // 다른 제안을 보는 동안 앞 제안의 실패가 나오지 않게 대상도 함께 둡니다.
  const [toast, setToast] = useState<{
    proposalId: number;
    message: string;
  } | null>(null);
  // 끝난 제안임을 알리는 알림창입니다.
  const [ended, setEnded] = useState<
    ({ proposalId: number } & ReturnType<typeof getEndedProposalCopy>) | null
  >(null);
  // 늦게 온 조회 결과가 다른 제안을 본 뒤에 나오지 않게 마지막 요청만 씁니다.
  const endedRequest = useRef(0);
  const [processing, setProcessing] = useState(false);
  const locked = useRef(false);
  // 제안을 확인하고 돌아왔을 때 이어서 볼 목록 위치입니다.
  const listScrollTop = useRef(0);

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

  // 거절이나 취소를 처리하는 중에는 결과가 엇갈리지 않게 다시 조회하지 않습니다.
  const retry = useCallback(() => {
    if (!locked.current) setStatus("loading");
  }, []);

  async function run<T>(
    proposalId: number,
    request: () => Promise<T>,
  ): Promise<ReplyResult<T>> {
    // 화면이 갱신되기 전에 연달아 눌러도 한 번만 보냅니다.
    if (locked.current) return { status: "ignored" };

    locked.current = true;
    setProcessing(true);
    try {
      const value = await request();
      setToast(null);
      return { status: "done", value };
    } catch (error) {
      if (!isEnded(error)) {
        setToast({ proposalId, message: FAILED_MESSAGE });
        return { status: "failed" };
      }
      setToast(null);
      setStatus("loading");
      return { status: "ended", error };
    } finally {
      locked.current = false;
      setProcessing(false);
    }
  }

  // 답할 수 없는 이유를 확인해 알림창으로 알립니다.
  async function showEnded(proposalId: number, error?: unknown) {
    const request = ++endedRequest.current;
    setToast(null);
    const copy =
      getReplyErrorCopy(error) ??
      getEndedProposalCopy(
        await findReceivedProposal(proposalId).catch(() => undefined),
      );
    if (request === endedRequest.current) setEnded({ proposalId, ...copy });
  }

  const clearEnded = useCallback(() => {
    endedRequest.current += 1;
    setEnded(null);
  }, []);

  // 답한 제안은 목록에서 빼고, 이미 끝난 제안이면 알림창으로 이유를 알립니다.
  async function reply<T>(proposalId: number, request: () => Promise<T>) {
    const result = await run(proposalId, request);
    if (result.status === "done") {
      setProposals((items) =>
        items.filter((item) => item.proposalId !== proposalId),
      );
    }
    if (result.status === "ended") void showEnded(proposalId, result.error);
    return result;
  }

  const accept = (proposalId: number) =>
    reply(proposalId, () => acceptProposal(proposalId));

  async function reject(proposal: ReceivedProposal) {
    const { proposalId } = proposal;
    const result = await reply(proposalId, () => rejectProposal(proposalId));
    if (result.status === "done") setRejected(proposal);
    return result;
  }

  async function undoReject(proposal: ReceivedProposal) {
    const { proposalId } = proposal;
    const { status: result } = await run(proposalId, () =>
      cancelProposalRejection(proposalId),
    );
    if (result === "failed" || result === "ignored") return;

    setRejected(null);
    if (result === "ended") setToast({ proposalId, message: ENDED_MESSAGE });
    if (result === "done") {
      // 서버와 같이 마감이 가까운 순서로 다시 넣습니다.
      setProposals((items) =>
        [...items, proposal].sort(
          (a, b) => Date.parse(a.replyDueAt) - Date.parse(b.replyDueAt),
        ),
      );
    }
  }

  return {
    status,
    // 답장 기한이 지난 제안은 목록에서 뺍니다.
    proposals: proposals.filter(
      ({ replyDueAt }) => Date.parse(replyDueAt) > now,
    ),
    // 보는 중에 기한이 지나도 화면이 사라지지 않게 거르지 않은 목록에서 찾습니다.
    findProposal: (proposalId: number) =>
      proposals.find((item) => item.proposalId === proposalId),
    now,
    retry,
    rejected,
    clearRejected: () => setRejected(null),
    processing,
    accept,
    reject,
    undoReject,
    toast,
    clearToast: () => setToast(null),
    ended,
    showEnded,
    clearEnded,
    listScrollTop,
  };
}

// 받은 제안 목록과 제안 확인 화면이 같은 상태를 나눠 씁니다.
export function useReceivedProposalsContext() {
  return useOutletContext<ReturnType<typeof useReceivedProposals>>();
}
