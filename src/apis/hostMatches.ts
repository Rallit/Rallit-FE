import { ApiError } from "@/apis/client";
import type {
  HostMatchCancelRequest,
  HostMatchManage,
} from "@/apis/hostMatches.types";
import type { MatchListItem } from "@/apis/matches.types";
import { fetchAllPages } from "@/apis/page";
import { authMode } from "@/platform/authConfig.web";
import { requestWithAuth } from "@/services/authSession";

const hostMatchPath = (matchId: number) => `/api/v1/host/matches/${matchId}`;

// 응답이 없으면 처리 중 상태가 풀리지 않으므로 시간 제한을 둔다.
export const hostMatchTimeout = () => AbortSignal.timeout(10_000);

// statuses를 빼면 마감 전 매치만 와서 항상 보낸다.
export async function getHostMatches(
  signal?: AbortSignal,
): Promise<MatchListItem[]> {
  if (import.meta.env.DEV && authMode === "mock") {
    const { getMockHostMatches } = await import("@/mocks/hostMatch");
    signal?.throwIfAborted();
    return getMockHostMatches();
  }

  return fetchAllPages<MatchListItem>(
    "/api/v1/host/matches",
    { statuses: "RECRUITING,CONFIRMED" },
    signal,
  );
}

export async function getHostMatch(
  matchId: number,
  signal?: AbortSignal,
): Promise<HostMatchManage> {
  if (import.meta.env.DEV && authMode === "mock") {
    const { getMockHostMatch } = await import("@/mocks/hostMatch");
    return getMockHostMatch(matchId);
  }

  const data = await requestWithAuth<HostMatchManage>(
    `${hostMatchPath(matchId)}/applications`,
    { signal },
  );
  if (
    data?.match?.matchId !== matchId ||
    !Array.isArray(data.pendingApplications) ||
    !Array.isArray(data.participants)
  ) {
    throw new ApiError(
      "protocol",
      "신청자 관리 응답 형식이 올바르지 않습니다.",
    );
  }
  return data;
}

export async function acceptApplication(
  matchId: number,
  applicationId: number,
): Promise<void> {
  if (import.meta.env.DEV && authMode === "mock") {
    const { acceptMockApplication } = await import("@/mocks/hostMatch");
    return acceptMockApplication(matchId, applicationId);
  }

  await requestWithAuth(
    `${hostMatchPath(matchId)}/applications/${applicationId}/accept`,
    { method: "POST", signal: hostMatchTimeout(), expectResult: false },
  );
}

export async function rejectApplication(
  matchId: number,
  applicationId: number,
): Promise<void> {
  if (import.meta.env.DEV && authMode === "mock") {
    const { rejectMockApplication } = await import("@/mocks/hostMatch");
    return rejectMockApplication(matchId, applicationId);
  }

  await requestWithAuth(
    `${hostMatchPath(matchId)}/applications/${applicationId}/reject`,
    { method: "POST", signal: hostMatchTimeout(), expectResult: false },
  );
}

export async function cancelRejection(
  matchId: number,
  applicationId: number,
): Promise<void> {
  if (import.meta.env.DEV && authMode === "mock") {
    const { cancelMockRejection } = await import("@/mocks/hostMatch");
    return cancelMockRejection(matchId, applicationId);
  }

  await requestWithAuth(
    `${hostMatchPath(matchId)}/applications/${applicationId}/cancel-rejection`,
    { method: "POST", signal: hostMatchTimeout(), expectResult: false },
  );
}

export async function cancelHostMatch(
  matchId: number,
  request: HostMatchCancelRequest,
): Promise<void> {
  if (import.meta.env.DEV && authMode === "mock") {
    const { cancelMockHostMatch } = await import("@/mocks/hostMatch");
    return cancelMockHostMatch(matchId, request);
  }

  await requestWithAuth(`${hostMatchPath(matchId)}/cancel`, {
    method: "POST",
    json: request,
    signal: hostMatchTimeout(),
    expectResult: false,
  });
}

export async function extendRecruitment(matchId: number): Promise<void> {
  if (import.meta.env.DEV && authMode === "mock") {
    const { extendMockRecruitment } = await import("@/mocks/hostMatch");
    return extendMockRecruitment(matchId);
  }

  await requestWithAuth(`${hostMatchPath(matchId)}/extend-recruitment`, {
    method: "POST",
    signal: hostMatchTimeout(),
    expectResult: false,
  });
}

export async function confirmHostMatch(matchId: number): Promise<void> {
  if (import.meta.env.DEV && authMode === "mock") {
    const { confirmMockHostMatch } = await import("@/mocks/hostMatch");
    return confirmMockHostMatch(matchId);
  }

  await requestWithAuth(`${hostMatchPath(matchId)}/confirm`, {
    method: "POST",
    signal: hostMatchTimeout(),
    expectResult: false,
  });
}
