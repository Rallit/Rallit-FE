import { ApiError } from "@/apis/client";
import { registerCourt } from "@/apis/courts";
import { fetchAllPages } from "@/apis/page";
import type {
  NewProposal,
  ProposableMatch,
  Proposal,
  ProposalRequest,
  ReceivedProposal,
  SentProposalPage,
} from "@/apis/proposals.types";
import { authMode } from "@/platform/authConfig.web";
import { requestWithAuth } from "@/services/authSession";

// 서버가 한 번에 주는 최대 개수입니다.
const MAX_PAGE_SIZE = 50;

// 응답이 없으면 버튼이 계속 잠기므로 시간 제한을 둡니다.
const REPLY_TIMEOUT_MS = 10_000;

// 내가 연 매치 중 아직 모집 중인 매치를 시작이 빠른 순으로 조회합니다.
// 제안할 수 없는 매치도 이유와 함께 포함됩니다.
export async function getProposableMatches(
  recipientUserId: number,
  signal: AbortSignal,
): Promise<ProposableMatch[]> {
  if (import.meta.env.DEV && authMode === "mock") {
    const { createMockProposableMatches } = await import("@/mocks/proposals");
    signal.throwIfAborted();
    return createMockProposableMatches(recipientUserId);
  }

  const result = await requestWithAuth<{ items: ProposableMatch[] }>(
    `/api/v1/host/matches?recipientUserId=${recipientUserId}&page=0&size=${MAX_PAGE_SIZE}`,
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

// 받은 제안을 상태와 관계없이 조회합니다. 필요한 만큼 받으면 shouldStop으로 멈춥니다.
async function fetchReceivedProposals(
  signal: AbortSignal,
  shouldStop: (items: ReceivedProposal[]) => boolean,
): Promise<ReceivedProposal[]> {
  if (import.meta.env.DEV && authMode === "mock") {
    const { createMockReceivedProposals } = await import("@/mocks/proposals");
    signal.throwIfAborted();
    return createMockReceivedProposals();
  }

  return fetchAllPages<ReceivedProposal>(
    "/api/v1/users/me/proposals/received",
    {},
    signal,
    shouldStop,
  );
}

// 응답을 기다리는 받은 제안을 마감이 가까운 순으로 조회합니다.
export async function getReceivedProposals(
  signal: AbortSignal,
): Promise<ReceivedProposal[]> {
  // 응답을 기다리는 제안이 항상 앞에 와서, 다른 상태가 나오면 더 받지 않습니다.
  const proposals = await fetchReceivedProposals(signal, (items) =>
    items.some(({ proposalStatus }) => proposalStatus !== "PENDING"),
  );

  // 서버는 수락·거절·만료된 제안도 함께 줍니다.
  return proposals.filter(({ proposalStatus }) => proposalStatus === "PENDING");
}

// 단건 조회 API가 없어, 끝난 제안의 상태는 목록에서 찾습니다.
export async function findReceivedProposal(
  proposalId: number,
): Promise<ReceivedProposal | undefined> {
  const isTarget = (item: ReceivedProposal) => item.proposalId === proposalId;
  const proposals = await fetchReceivedProposals(
    AbortSignal.timeout(REPLY_TIMEOUT_MS),
    (items) => items.some(isTarget),
  );
  return proposals.find(isTarget);
}

// 받은 제안을 수락합니다. 입금을 기다리는 신청이 생기며, 그 신청의 ID를 돌려줍니다.
export async function acceptProposal(proposalId: number): Promise<number> {
  if (import.meta.env.DEV && authMode === "mock") {
    const { acceptMockProposal } = await import("@/mocks/proposals");
    return acceptMockProposal(proposalId);
  }

  const result = await requestWithAuth<{ applicationId: number }>(
    `/api/v1/proposals/${proposalId}/accept`,
    { method: "POST", signal: AbortSignal.timeout(REPLY_TIMEOUT_MS) },
  );
  if (!Number.isSafeInteger(result?.applicationId)) {
    throw new ApiError("protocol", "제안 수락 응답을 확인하지 못했습니다.");
  }
  return result.applicationId;
}

// 받은 제안을 거절합니다.
export async function rejectProposal(proposalId: number): Promise<void> {
  if (import.meta.env.DEV && authMode === "mock") {
    const { rejectMockProposal } = await import("@/mocks/proposals");
    return rejectMockProposal(proposalId);
  }

  await requestWithAuth(`/api/v1/proposals/${proposalId}/reject`, {
    method: "POST",
    signal: AbortSignal.timeout(REPLY_TIMEOUT_MS),
    expectResult: false,
  });
}

// 거절을 되돌립니다. 답장 기한은 처음 그대로입니다.
export async function cancelProposalRejection(
  proposalId: number,
): Promise<void> {
  if (import.meta.env.DEV && authMode === "mock") {
    const { cancelMockProposalRejection } = await import("@/mocks/proposals");
    return cancelMockProposalRejection(proposalId);
  }

  await requestWithAuth(`/api/v1/proposals/${proposalId}/cancel-rejection`, {
    method: "POST",
    signal: AbortSignal.timeout(REPLY_TIMEOUT_MS),
    expectResult: false,
  });
}

// 내가 보낸 제안을 최신순으로 한 페이지씩 조회합니다.
export async function getSentProposalPage(
  page: number,
  size: number,
  signal: AbortSignal,
): Promise<SentProposalPage> {
  if (import.meta.env.DEV && authMode === "mock") {
    const { createMockSentProposalPage } = await import("@/mocks/proposals");
    signal.throwIfAborted();
    return createMockSentProposalPage(page, size);
  }

  const result = await requestWithAuth<SentProposalPage>(
    `/api/v1/users/me/proposals/sent?page=${page}&size=${size}`,
    { signal },
  );
  if (
    !Array.isArray(result?.items) ||
    typeof result.hasNext !== "boolean" ||
    !Number.isSafeInteger(result.totalElements)
  ) {
    throw new ApiError(
      "protocol",
      "보낸 제안 목록 응답 형식이 올바르지 않습니다.",
    );
  }
  return result;
}

export async function sendProposal(
  request: ProposalRequest,
): Promise<Proposal> {
  if (import.meta.env.DEV && authMode === "mock") {
    return {
      proposalId: 1,
      matchId: "matchId" in request ? request.matchId : 204,
    };
  }

  const proposal = await requestWithAuth<Proposal>("/api/v1/proposals", {
    method: "POST",
    json: request,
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
): Promise<Proposal> {
  // 목 모드는 코트 등록을 지원하지 않아 등록 없이 보냅니다.
  const { courtId } =
    import.meta.env.DEV && authMode === "mock"
      ? { courtId: 1 }
      : await registerCourt(court);

  return sendProposal({
    recipientUserId,
    newMatch: { ...match, reservation: { ...match.reservation, courtId } },
    message,
  });
}
