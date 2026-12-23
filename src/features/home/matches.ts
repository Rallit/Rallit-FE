import type { MatchListItem, MatchStatus } from "@/apis/matches.types";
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

export type HomeMatch = {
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

function formatHomeMatchTypes({
  matchTypes,
  sameGenderOnly,
  hostGender,
}: MatchListItem) {
  if (sameGenderOnly !== true) return formatMatchTypes(matchTypes);

  return matchTypes
    .map((type) => {
      if (type === "DOUBLES") {
        if (hostGender === "MALE") return "남자복식";
        if (hostGender === "FEMALE") return "여자복식";
      }
      return formatMatchTypes([type]);
    })
    .join(", ");
}

export function toHomeMatch(match: MatchListItem): HomeMatch {
  return {
    id: String(match.matchId),
    dateLabel: formatMatchStart(match.startsAt),
    courtName: match.courtName,
    courtImagePath: match.courtThumbnailUrl,
    matchType: formatHomeMatchTypes(match),
    skillLevel: formatNtrpRange(match.minNtrp, match.maxNtrp),
    price: match.participationFee,
    participantCount: match.currentParticipantCount,
    capacity: match.capacity,
    recruitmentLabel: matchStatusLabels[match.matchStatus],
  };
}
