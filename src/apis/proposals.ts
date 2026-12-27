import { ApiError } from "@/apis/client";
import type { MatchListItem, MatchListPage } from "@/apis/matches.types";
import type { Proposal, ProposalRequest } from "@/apis/proposals.types";
import { authMode } from "@/platform/authConfig.web";
import { requestWithAuth } from "@/services/authSession";

// 서버가 한 번에 주는 최대 개수입니다. 모집 중인 내 매치만 나와서 한 페이지면 충분합니다.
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

export async function sendProposal(
  request: ProposalRequest,
  signal: AbortSignal,
): Promise<Proposal> {
  if (import.meta.env.DEV && authMode === "mock") {
    signal.throwIfAborted();
    return { proposalId: 1, matchId: request.matchId };
  }

  const proposal = await requestWithAuth<Proposal>("/api/v1/proposals", {
    method: "POST",
    json: request,
    signal,
  });
  if (
    !Number.isSafeInteger(proposal?.proposalId) ||
    proposal.matchId !== request.matchId
  ) {
    throw new ApiError("protocol", "경기 제안 응답을 확인하지 못했습니다.");
  }
  return proposal;
}
