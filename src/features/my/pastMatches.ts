import type { PastMatch, PastMatchFilter } from "@/apis/matches.types";
import {
  formatGenderedMatchTypes,
  formatMatchStart,
  formatNtrpRange,
} from "@/features/match-detail/format";
import { getApplicationDetailPath } from "@/features/match-schedule/applicationDetail";
import { getHostMatchPath } from "@/features/match-schedule/hostMatch";

export const PAST_MATCHES_PATH = "/my/matches";

export const PAST_MATCH_FILTERS: { value: PastMatchFilter; label: string }[] = [
  { value: "ALL", label: "전체" },
  { value: "COMPLETED", label: "완료" },
  { value: "CANCELED", label: "취소됨" },
  { value: "HOSTED", label: "호스트" },
];

export function parsePastMatchFilter(value: string | null): PastMatchFilter {
  return (
    PAST_MATCH_FILTERS.find((filter) => filter.value === value)?.value ?? "ALL"
  );
}

export const PAST_MATCH_RESULT_LABELS: Record<PastMatch["result"], string> = {
  COMPLETED: "완료",
  CANCELED: "취소",
};

// 완료된 매치는 결과 API를 연동할 때 매치 결과 화면으로 연결한다.
function getPastMatchPath({ result, hosted, applicationId, match }: PastMatch) {
  if (result !== "CANCELED") return undefined;
  if (hosted) return getHostMatchPath(match.matchId);
  return applicationId === null
    ? undefined
    : getApplicationDetailPath(applicationId);
}

export function toPastMatchCard(item: PastMatch) {
  const { match, result, hosted } = item;
  return {
    href: getPastMatchPath(item),
    badge: {
      label: PAST_MATCH_RESULT_LABELS[result],
      variant:
        result === "COMPLETED" ? ("brand" as const) : ("neutral" as const),
    },
    dateLabel: formatMatchStart(match.startsAt),
    courtName: match.courtName,
    courtImagePath: match.courtThumbnailUrl,
    matchType: formatGenderedMatchTypes(match),
    skillLevel: formatNtrpRange(match.minNtrp, match.maxNtrp),
    price: hosted ? match.participationFee : match.paymentAmount,
  };
}
