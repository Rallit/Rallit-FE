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

const PROPOSAL_ERROR_MESSAGES: Record<string, string> = {
  RECIPIENT_NOT_ACCEPTING_PROPOSALS:
    "현재 매치 제안을 받을 수 없는 플레이어예요.",
  RECIPIENT_ALREADY_APPLIED:
    "이미 해당 매치에 신청했거나 참여 중인 플레이어예요.",
  PROPOSAL_DUPLICATED: "이미 제안을 보낸 매치예요.",
  PROPOSAL_REJECTED: "해당 매치로는 다시 제안할 수 없어요.",
  GENDER_NOT_RECRUITED: "매치의 모집 조건과 맞지 않는 플레이어예요.",
  RECRUITMENT_FULL: "해당 모집 인원이 모두 찼어요.",
  MATCH_NOT_RECRUITING: "모집이 종료된 매치예요.",
  MATCH_RECRUITMENT_CLOSED: "모집이 종료된 매치예요.",
  USER_NOT_FOUND: "더 이상 제안할 수 없는 플레이어예요.",
  MATCH_NOT_FOUND: "더 이상 이용할 수 없는 매치예요.",
};

const CLOSED_MATCH_CODES = [
  "MATCH_NOT_RECRUITING",
  "MATCH_RECRUITMENT_CLOSED",
  "MATCH_NOT_FOUND",
];

export function getProposalFailure(error: unknown) {
  const code = (error instanceof ApiError && error.code) || "";
  return {
    message:
      PROPOSAL_ERROR_MESSAGES[code] ??
      "제안 전송 여부를 확인하지 못했어요. 다시 확인해 주세요.",
    matchClosed: CLOSED_MATCH_CODES.includes(code),
  };
}
