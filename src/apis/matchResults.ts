import { ApiError } from "@/apis/client";
import type { MatchResult } from "@/apis/matchResults.types";
import { authMode } from "@/platform/authConfig.web";

// 결과 API가 나오기 전까지는 목 모드에서만 동작한다.
async function loadMock() {
  if (import.meta.env.DEV && authMode === "mock") {
    return import("@/mocks/matchResults");
  }
  throw new ApiError("configuration", "매치 결과 API가 아직 없습니다.");
}

export async function getMatchResult(
  matchId: number,
  signal?: AbortSignal,
): Promise<MatchResult> {
  const mock = await loadMock();
  signal?.throwIfAborted();
  return mock.getMockMatchResult(matchId);
}
