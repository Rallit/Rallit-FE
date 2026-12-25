import { ApiError } from "@/apis/client";
import type { MatchType } from "@/apis/matches.types";
import { authMode } from "@/platform/authConfig.web";
import { requestWithAuth } from "@/services/authSession";

// 조건을 저장한 적이 없으면 matchTypes는 빈 배열, NTRP는 null로 온다.
export type RecentConditions = {
  matchTypes: MatchType[];
  sameGenderOnly: boolean;
  minNtrp: number | null;
  maxNtrp: number | null;
};

const recentConditionsPath = "/api/v1/users/me/recent-conditions";

export async function getRecentConditions(
  signal: AbortSignal,
): Promise<RecentConditions> {
  if (import.meta.env.DEV && authMode === "mock") {
    const { mockHomeFilters } = await import("@/mocks/homeFilters");
    signal.throwIfAborted();
    return mockHomeFilters.recentConditions;
  }

  const result = await requestWithAuth<RecentConditions>(recentConditionsPath, {
    signal,
  });
  if (!Array.isArray(result?.matchTypes)) {
    throw new ApiError("protocol", "이전 조건 응답 형식이 올바르지 않습니다.");
  }
  return result;
}

// 보낸 값으로 전체를 교체하므로 네 값을 모두 보낸다.
export async function saveRecentConditions(
  conditions: RecentConditions,
): Promise<void> {
  if (import.meta.env.DEV && authMode === "mock") {
    const { mockHomeFilters } = await import("@/mocks/homeFilters");
    mockHomeFilters.recentConditions = conditions;
    return;
  }

  await requestWithAuth<RecentConditions>(recentConditionsPath, {
    method: "PUT",
    json: conditions,
  });
}
