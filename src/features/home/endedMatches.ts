import type { FinishedMatch } from "@/apis/matches.types";
import {
  formatGenderedMatchTypes,
  formatMatchStart,
  formatNtrpRange,
} from "@/features/match-detail/format";

export const ENDED_MATCHES_PATH = "/matches/ended";

export type EndedMatch = {
  id: string;
  dateLabel: string;
  courtName: string;
  courtImagePath: string | null;
  matchType: string;
  skillLevel: string;
  resultConfirmAt: string;
};

export function toEndedMatch({
  resultConfirmAt,
  match,
}: FinishedMatch): EndedMatch {
  return {
    id: String(match.matchId),
    dateLabel: formatMatchStart(match.startsAt),
    courtName: match.courtName,
    courtImagePath: match.courtThumbnailUrl,
    matchType: formatGenderedMatchTypes(match),
    skillLevel: formatNtrpRange(match.minNtrp, match.maxNtrp),
    resultConfirmAt,
  };
}

const MINUTE_MS = 60 * 1000;
// 빨간 배지 기준(분)
const URGENT_UNDER_MINUTES = 60;

// 남은 시간을 분 단위로 올려 "1시간 2분" 형태로 만든다.
export function formatDuration(ms: number) {
  const totalMinutes = Math.ceil(ms / MINUTE_MS);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return [hours && `${hours}시간`, minutes && `${minutes}분`]
    .filter(Boolean)
    .join(" ");
}

export function remainingBadge(resultConfirmAt: string, now: Date) {
  const remaining = Date.parse(resultConfirmAt) - now.getTime();
  if (remaining <= 0) return null;

  const duration = formatDuration(remaining);
  const urgent = Math.ceil(remaining / MINUTE_MS) < URGENT_UNDER_MINUTES;

  return { label: urgent ? `${duration} 남음` : duration, urgent };
}
