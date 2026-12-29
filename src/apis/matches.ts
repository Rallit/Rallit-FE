import type {
  FinishedMatch,
  MatchApplication,
  MatchCreateRequest,
  MatchCreateResponse,
  MatchDetail,
  MatchListPage,
  MatchListParams,
} from "@/apis/matches.types";
import { ApiError } from "@/apis/client";
import { fetchAllPages } from "@/apis/page";
import { authMode } from "@/platform/authConfig.web";
import { requestWithAuth } from "@/services/authSession";

export async function getMatches(
  params: MatchListParams = {},
  signal?: AbortSignal,
): Promise<MatchListPage> {
  const query = new URLSearchParams();
  const requestedPage = params.page ?? 0;

  for (const key of [
    "sort",
    "dates",
    "startTimeFrom",
    "startTimeTo",
    "matchTypes",
    "areaCodes",
    "minNtrp",
    "maxNtrp",
    "sameGenderOnly",
    "applicableOnly",
    "rankedOnly",
    "page",
    "size",
  ] as const) {
    const value = params[key];
    if (value === undefined) continue;
    for (const item of Array.isArray(value) ? value : [value]) {
      if (item !== "") query.append(key, String(item));
    }
  }

  const result = await requestWithAuth<MatchListPage>(
    query.size ? `/api/v1/matches?${query}` : "/api/v1/matches",
    { signal },
  );

  if (
    !Array.isArray(result?.items) ||
    !Number.isSafeInteger(result.page) ||
    result.page < 0 ||
    result.page > 10000 ||
    result.page !== requestedPage ||
    !Number.isSafeInteger(result.size) ||
    result.size < 1 ||
    result.size > 50 ||
    result.items.length > result.size ||
    !Number.isSafeInteger(result.totalElements) ||
    result.totalElements < result.items.length ||
    typeof result.hasNext !== "boolean"
  ) {
    throw new ApiError("protocol", "매치 목록 응답 형식이 올바르지 않습니다.");
  }

  return result;
}

// 끝난 지 72시간이 안 된 내 매치. 결과 확정이 빠른 순이다.
export async function getFinishedMatches(
  signal?: AbortSignal,
): Promise<FinishedMatch[]> {
  if (import.meta.env.DEV && authMode === "mock") {
    const { getMockFinishedMatches } = await import("@/mocks/endedMatches");
    signal?.throwIfAborted();
    return getMockFinishedMatches();
  }

  return fetchAllPages<FinishedMatch>(
    "/api/v1/users/me/matches/finished",
    {},
    signal,
  );
}

export async function getMatchDetail(
  matchId: number,
  signal: AbortSignal,
): Promise<MatchDetail> {
  if (import.meta.env.DEV && authMode === "mock") {
    const { createMockMatchDetail } = await import("@/mocks/matchDetail");
    signal.throwIfAborted();
    return createMockMatchDetail(matchId);
  }

  const detail = await requestWithAuth<MatchDetail>(
    `/api/v1/matches/${matchId}`,
    { signal },
  );
  if (detail?.matchId !== matchId) {
    throw new ApiError("protocol", "매치 상세 응답 형식이 올바르지 않습니다.");
  }
  return detail;
}

export async function applyToMatch(
  matchId: number,
  signal: AbortSignal,
): Promise<MatchApplication> {
  if (import.meta.env.DEV && authMode === "mock") {
    signal.throwIfAborted();
    return {
      applicationId: 1,
      matchId,
      status: "PENDING",
      appliedAt: new Date().toISOString(),
    };
  }

  const application = await requestWithAuth<MatchApplication>(
    `/api/v1/matches/${matchId}/applications`,
    { method: "POST", json: { refundPolicyAgreed: true }, signal },
  );
  if (application?.matchId !== matchId || application.status !== "PENDING") {
    throw new ApiError("protocol", "참가 신청 응답을 확인하지 못했습니다.");
  }
  return application;
}

export async function createMatch(
  request: MatchCreateRequest,
  signal?: AbortSignal,
): Promise<MatchCreateResponse> {
  if (import.meta.env.DEV && authMode === "mock") {
    throw new ApiError(
      "configuration",
      "Mock 인증 모드에서는 매치 생성을 지원하지 않습니다.",
    );
  }

  const match = await requestWithAuth<MatchCreateResponse>("/api/v1/matches", {
    method: "POST",
    json: request,
    signal,
  });
  if (
    !Number.isSafeInteger(match?.matchId) ||
    match.matchId <= 0 ||
    !Number.isSafeInteger(match.courtSlotId) ||
    match.courtSlotId <= 0 ||
    match.courtId !== request.reservation.courtId
  ) {
    throw new ApiError("protocol", "매치 생성 응답 형식이 올바르지 않습니다.");
  }
  return match;
}
