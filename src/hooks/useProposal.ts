import { useCallback, useEffect, useRef, useState } from "react";
import { getPlayerProfile } from "@/apis/players";
import type { PlayerProfile } from "@/apis/players.types";
import {
  getProposableMatches,
  getSentProposals,
  sendNewMatchProposal,
  sendProposal,
} from "@/apis/proposals";
import type { NewProposal } from "@/apis/proposals.types";
import {
  getProposalFailure,
  toProposalMatches,
} from "@/features/players/proposal";

type ProposalState =
  | { status: "loading" | "error" }
  | {
      status: "success";
      player: PlayerProfile;
      matches: ReturnType<typeof toProposalMatches>;
    };

export function useProposal(userId: number) {
  const [state, setState] = useState<ProposalState>({ status: "loading" });
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const request = useRef<AbortController | null>(null);

  useEffect(() => {
    if (state.status !== "loading") return;

    const controller = new AbortController();
    const { signal } = controller;

    Promise.all([
      getPlayerProfile(userId, signal),
      getProposableMatches(signal),
      // 못 불러와도 제안은 할 수 있고, 보낼 수 없는 매치는 서버가 알려 줍니다.
      getSentProposals(signal).catch(() => []),
    ])
      .then(([player, matches, sentProposals]) => {
        if (signal.aborted) return;
        setState({
          status: "success",
          player,
          matches: toProposalMatches(matches, sentProposals, userId),
        });
      })
      .catch(() => {
        if (!signal.aborted) setState({ status: "error" });
      });

    return () => controller.abort();
  }, [state.status, userId]);

  useEffect(() => () => request.current?.abort(), []);

  const retry = useCallback(() => setState({ status: "loading" }), []);
  const clearSendError = useCallback(() => setSendError(null), []);

  // 결과를 돌려줍니다. 보내는 중에 화면을 닫으면 결과를 쓰지 않습니다.
  async function send(
    target: { matchId: number } | NewProposal,
  ): Promise<"sent" | "failed" | "matches-changed"> {
    // 화면이 갱신되기 전에 연달아 눌러도 한 번만 보냅니다.
    if (request.current) return "failed";

    const controller = new AbortController();
    request.current = controller;
    setSending(true);
    setSendError(null);
    try {
      if ("matchId" in target)
        await sendProposal(
          { recipientUserId: userId, matchId: target.matchId },
          controller.signal,
        );
      else await sendNewMatchProposal(userId, target, controller.signal);
      return controller.signal.aborted ? "failed" : "sent";
    } catch (error) {
      if (controller.signal.aborted) return "failed";
      const { message, matchesChanged } = getProposalFailure(error);
      setSendError(message);
      return matchesChanged ? "matches-changed" : "failed";
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setSending(false);
    }
  }

  return {
    state,
    retry,
    sending,
    sendError,
    setSendError,
    clearSendError,
    send,
  };
}
