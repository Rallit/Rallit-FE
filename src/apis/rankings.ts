import { ApiError } from "@/apis/client";
import type {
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
