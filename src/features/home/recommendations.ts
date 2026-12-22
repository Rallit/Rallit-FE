import type { MatchStatus, RecommendedMatchItem } from "@/apis/matches.types";
import {
  formatMatchStart,
  formatMatchTypes,
  formatNtrpRange,
} from "@/features/match-detail/format";

const matchStatusLabels: Record<MatchStatus, string> = {
  PENDING_APPROVAL: "승인 대기",
  RECRUITING: "모집중",
  CONFIRMED: "매치 확정",
  COMPLETED: "매치 종료",
  CANCELED: "매치 취소",
};

export type RecommendedMatch = {
  id: string;
  dateLabel: string;
  courtName: string;
  courtImagePath: string | null;
  matchType: string;
  skillLevel: string;
  price: number;
  participantCount: number;
  capacity: number;
  recruitmentLabel: string;
};

export function toRecommendedMatch({
  match,
}: RecommendedMatchItem): RecommendedMatch {
  return {
    id: String(match.matchId),
    dateLabel: formatMatchStart(match.startsAt),
    courtName: match.courtName,
    courtImagePath: match.courtThumbnailUrl,
    matchType: formatMatchTypes(match.matchTypes),
    skillLevel: formatNtrpRange(match.minNtrp, match.maxNtrp),
    price: match.participationFee,
    participantCount: match.currentParticipantCount,
    capacity: match.capacity,
    recruitmentLabel: matchStatusLabels[match.matchStatus],
  };
}
