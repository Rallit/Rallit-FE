import { ApiError } from "@/apis/client";
import { registerCourt } from "@/apis/courts";
import type { MatchListItem, MatchListPage } from "@/apis/matches.types";
import type {
  NewProposal,
  Proposal,
  ProposalRequest,
  SentProposal,
} from "@/apis/proposals.types";
import { authMode } from "@/platform/authConfig.web";
import { requestWithAuth } from "@/services/authSession";

// 서버가 한 번에 주는 최대 개수입니다. 두 목록 모두 첫 페이지만 조회합니다.
const MAX_PAGE_SIZE = 50;

// 내가 연 매치 중 아직 모집 중인 매치를 시작이 빠른 순으로 조회합니다.
export async function getProposableMatches(
  signal: AbortSignal,
): Promise<MatchListItem[]> {
  if (import.meta.env.DEV && authMode === "mock") {
    const { createMockProposableMatches } = await import("@/mocks/proposals");
    signal.throwIfAborted();
    return createMockProposableMatches();
  }

  const result = await requestWithAuth<MatchListPage>(
    `/api/v1/host/matches?page=0&size=${MAX_PAGE_SIZE}`,
    { signal },
  );
  if (!Array.isArray(result?.items)) {
    throw new ApiError(
      "protocol",
      "내가 연 매치 목록 응답 형식이 올바르지 않습니다.",
    );
  }
  return result.items;
}

// 내가 보낸 제안을 최신순으로 조회합니다.
export async function getSentProposals(
  signal: AbortSignal,
): Promise<SentProposal[]> {
  if (import.meta.env.DEV && authMode === "mock") {
    const { mockSentProposals } = await import("@/mocks/proposals");
    signal.throwIfAborted();
    return mockSentProposals;
  }

  const result = await requestWithAuth<{ items: SentProposal[] }>(
    `/api/v1/users/me/proposals/sent?page=0&size=${MAX_PAGE_SIZE}`,
    { signal },
  );
  if (!Array.isArray(result?.items)) {
    throw new ApiError(
      "protocol",
      "보낸 제안 목록 응답 형식이 올바르지 않습니다.",
    );
  }
  return result.items;
}

export async function sendProposal(
  request: ProposalRequest,
  signal: AbortSignal,
): Promise<Proposal> {
  if (import.meta.env.DEV && authMode === "mock") {
    signal.throwIfAborted();
    return {
      proposalId: 1,
      matchId: "matchId" in request ? request.matchId : 204,
    };
  }

  const proposal = await requestWithAuth<Proposal>("/api/v1/proposals", {
    method: "POST",
    json: request,
    signal,
  });
  if (
    !Number.isSafeInteger(proposal?.proposalId) ||
    !Number.isSafeInteger(proposal.matchId) ||
    ("matchId" in request && proposal.matchId !== request.matchId)
  ) {
    throw new ApiError("protocol", "경기 제안 응답을 확인하지 못했습니다.");
  }
  return proposal;
}

// 새로 입력한 경기는 코트를 먼저 등록한 뒤 제안합니다. 제안과 함께 매치가 열립니다.
export async function sendNewMatchProposal(
  recipientUserId: number,
  { court, match, message }: NewProposal,
  signal: AbortSignal,
): Promise<Proposal> {
  // 목 모드는 코트 등록을 지원하지 않아 등록 없이 보냅니다.
  const { courtId } =
    import.meta.env.DEV && authMode === "mock"
      ? { courtId: 1 }
      : await registerCourt(court, signal);

  return sendProposal(
    {
      recipientUserId,
      newMatch: { ...match, reservation: { ...match.reservation, courtId } },
      message,
    },
    signal,
  );
}
