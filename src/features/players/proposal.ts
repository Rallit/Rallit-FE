import { ApiError } from "@/apis/client";
import type { MatchListItem } from "@/apis/matches.types";
import type { PlayerProfile } from "@/apis/players.types";
import { toHomeMatch } from "@/features/home/matches";
import { formatExperience } from "@/features/match-detail/format";
import { GENDER_LABELS } from "@/features/match-schedule/hostMatch";

const AGE_GROUP_LABELS: Record<PlayerProfile["ageGroup"], string> = {
  TEENS: "10대",
  TWENTIES: "20대",
  THIRTIES: "30대",
  FORTIES: "40대",
  FIFTIES: "50대",
  SIXTIES_OR_OLDER: "60대 이상",
};

export function formatPlayerSkill({ experienceYears, ntrp }: PlayerProfile) {
  return `${formatExperience(experienceYears)}, NTRP ${ntrp}`;
}

export function formatPlayerProfile({ gender, ageGroup }: PlayerProfile) {
  return `${GENDER_LABELS[gender]}, ${AGE_GROUP_LABELS[ageGroup]}`;
}

// 자리가 모두 찬 매치는 제안할 수 없어 뺍니다.
export function toProposalMatches(matches: readonly MatchListItem[]) {
  return matches
    .filter((match) => match.currentParticipantCount < match.capacity)
    .map((match) => ({
      matchId: match.matchId,
      card: { ...toHomeMatch(match), region: match.areaName ?? undefined },
    }));
}

// 서버가 제안을 거절한 이유별 안내입니다.
const PROPOSAL_ERROR_MESSAGES: Record<string, string> = {
  RECIPIENT_NOT_ACCEPTING_PROPOSALS:
    "지금은 경기 제안을 받지 않는 플레이어예요.",
  RECIPIENT_ALREADY_APPLIED:
    "이미 이 매치에 신청했거나 참가 중인 플레이어예요.",
  PROPOSAL_DUPLICATED: "이미 이 매치로 제안한 플레이어예요.",
  PROPOSAL_REJECTED:
    "이 매치 제안을 거절한 플레이어예요. 다른 매치로 제안해 주세요.",
  GENDER_NOT_RECRUITED: "이 매치에서 모집하는 성별이 아니에요.",
  RECRUITMENT_FULL: "해당 성별의 모집 인원이 모두 찼어요.",
  MATCH_NOT_RECRUITING: "모집 중인 매치가 아니에요.",
  MATCH_RECRUITMENT_CLOSED: "모집 기한이 지난 매치예요.",
  USER_NOT_FOUND: "플레이어를 찾을 수 없어요.",
  MATCH_NOT_FOUND: "매치를 찾을 수 없어요.",
};

export function getProposalErrorMessage(error: unknown) {
  const code = error instanceof ApiError ? error.code : undefined;
  return (
    PROPOSAL_ERROR_MESSAGES[code ?? ""] ??
    "제안을 보내지 못했어요. 다시 시도해 주세요."
  );
}
