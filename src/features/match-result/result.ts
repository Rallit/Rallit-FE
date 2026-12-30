import type { MatchReportReason, MatchResult } from "@/apis/matchResults.types";
import { authMode } from "@/platform/authConfig.web";

// 결과가 저장되지 않으므로 목 모드에서만 들어갈 수 있다. API를 연동할 때 지운다.
export const MATCH_RESULT_ENABLED = import.meta.env.DEV && authMode === "mock";

export const MATCH_RESULT_PATH = "/matches/:matchId/result";

export function getMatchResultPath(matchId: number | string) {
  return `/matches/${matchId}/result`;
}

const REPORT_PERIOD_MS = 7 * 24 * 60 * 60 * 1000;
export const REPORT_DETAIL_MIN_LENGTH = 10;
export const REPORT_DETAIL_MAX_LENGTH = 100;

export const REPORT_REASON_LABELS: Record<MatchReportReason, string> = {
  MISMATCH: "실제 경기와의 불일치",
  DISHONEST_INPUT: "플레이어의 부정한 입력",
  OTHER: "기타(직접 입력)",
};

export function canSubmitReport(
  reason: MatchReportReason | null,
  detail: string,
) {
  if (reason === null) return false;
  return reason !== "OTHER" || detail.trim().length >= REPORT_DETAIL_MIN_LENGTH;
}

// 신고 버튼 자리에 무엇을 보여줄지와 그 아래 안내 문구를 정한다.
export function getReportState(result: MatchResult, now: number) {
  const { status, games, report, resultConfirmAt } = result;

  if (status === "VOIDED") {
    return {
      button: report.reportedByMe ? ("done" as const) : null,
      notice: {
        message: "참가자 3/4 이상의 신고가 접수되어 매치가 무효 처리 됐어요.",
        progress: null,
      },
    };
  }

  const reportable =
    status === "CONFIRMED" &&
    games.length > 0 &&
    now < Date.parse(resultConfirmAt) + REPORT_PERIOD_MS;
  if (!reportable) return { button: null, notice: null };

  return {
    button: report.reportedByMe ? ("done" as const) : ("available" as const),
    notice:
      report.count > 0
        ? {
            message: `신고 ${report.requiredCount - report.count}건이 더 접수되면 이 매치는 무효 처리돼요.`,
            progress: `${report.count}/${report.requiredCount}`,
          }
        : null,
  };
}
