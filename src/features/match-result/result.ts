import { authMode } from "@/platform/authConfig.web";

// 결과가 저장되지 않으므로 목 모드에서만 들어갈 수 있다. API를 연동할 때 지운다.
export const MATCH_RESULT_ENABLED = import.meta.env.DEV && authMode === "mock";

export const MATCH_RESULT_PATH = "/matches/:matchId/result";

export function getMatchResultPath(matchId: number | string) {
  return `/matches/${matchId}/result`;
}
