import { ApiError } from "@/apis/client";
import type {
  PlayerRanking,
  PreviousRanking,
  RankingPeriod,
  RankingSort,
  Rankings,
} from "@/apis/rankings.types";
import { authMode } from "@/platform/authConfig.web";
import { requestWithAuth } from "@/services/authSession";

// 위쪽 3명과, 아래 내 주변 순위가 바로 이어지는지 확인할 4번째 회원까지 받습니다.
const PAGE_SIZE = 4;

export async function getRankings(
  period: RankingPeriod,
  sort: RankingSort,
  signal: AbortSignal,
): Promise<Rankings> {
  if (import.meta.env.DEV && authMode === "mock") {
    const { createMockRankings } = await import("@/mocks/rankings");
    signal.throwIfAborted();
    return createMockRankings(period, sort);
  }

  const query = new URLSearchParams({
    period,
    sort,
    size: String(PAGE_SIZE),
  });
  const result = await requestWithAuth<Rankings>(`/api/v1/rankings?${query}`, {
    signal,
  });
  if (!Array.isArray(result?.players?.items) || !Array.isArray(result.nearMe)) {
    throw new ApiError("protocol", "순위표 응답 형식이 올바르지 않습니다.");
  }
  return result;
}

// 순위표의 정렬과 상관없이 언제나 포인트순 순위입니다.
export async function getPlayerRanking(
  userId: number | "me",
  period: RankingPeriod,
  signal: AbortSignal,
): Promise<PlayerRanking> {
  if (import.meta.env.DEV && authMode === "mock") {
    const { createMockPlayerRanking } = await import("@/mocks/rankings");
    signal.throwIfAborted();
    return createMockPlayerRanking(userId, period);
  }

  const result = await requestWithAuth<PlayerRanking>(
    `/api/v1/rankings/${userId}?period=${period}`,
    { signal },
  );
  if (!Number.isSafeInteger(result?.points)) {
    throw new ApiError("protocol", "회원 순위 응답 형식이 올바르지 않습니다.");
  }
  return result;
}

export async function getLastWeekRanking(
  signal: AbortSignal,
): Promise<PreviousRanking> {
  if (import.meta.env.DEV && authMode === "mock") {
    const { mockLastWeekRanking } = await import("@/mocks/rankings");
    signal.throwIfAborted();
    return mockLastWeekRanking;
  }

  const result = await requestWithAuth<PreviousRanking>(
    "/api/v1/rankings/previous?period=WEEK",
    { signal },
  );
  if (!result) {
    throw new ApiError(
      "protocol",
      "지난주 순위 응답 형식이 올바르지 않습니다.",
    );
  }
  return result;
}
