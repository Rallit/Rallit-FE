import { ApiError } from "@/apis/client";
import type { MatchListItem } from "@/apis/matches.types";
import type { PlayerProfile } from "@/apis/players.types";
import type { SentProposal } from "@/apis/proposals.types";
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

export function formatReplyTimeLeft(replyDueAt: string, now: number) {
  const minutes = Math.ceil((Date.parse(replyDueAt) - now) / (60 * 1000));
  const urgent = minutes < 60;

  return {
    label: urgent
      ? `${minutes}분 남음`
      : `${Math.floor(minutes / 60)}시간 남음`,
    urgent,
  };
}

// 자리가 모두 찬 매치는 빼고, 이 플레이어에게 다시 제안할 수 없는 매치에는 이유를 붙입니다.
export function toProposalMatches(
  matches: readonly MatchListItem[],
  sentProposals: readonly SentProposal[],
  userId: number,
) {
  const blockedMessages = new Map<number, string>();
  for (const { proposalStatus, recipient, match } of sentProposals) {
    const message = BLOCKED_MESSAGES[proposalStatus];
    if (message && recipient.userId === userId)
      blockedMessages.set(match.matchId, message);
  }

  return matches
    .filter((match) => match.currentParticipantCount < match.capacity)
    .map((match) => ({
      matchId: match.matchId,
      card: { ...toHomeMatch(match), region: match.areaName ?? undefined },
      blockedMessage: blockedMessages.get(match.matchId),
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
  MATCH_DUPLICATED:
    "같은 시간에 이미 연 매치가 있어요. 내가 연 매치에서 골라 주세요.",
  MATCH_START_TOO_SOON: "예약 일시가 지났어요. 다시 선택해 주세요.",
  MATCH_INVALID_SCHEDULE: "예약 일시를 확인해 주세요.",
  MATCH_RESERVATION_DATE_OUT_OF_RANGE: "예약 일시를 확인해 주세요.",
  MATCH_INVALID_RECRUIT_COUNT: "모집 인원을 확인해 주세요.",
  MATCH_TYPE_GENDER_CONFLICT: "경기 방식과 모집 인원을 확인해 주세요.",
  COURT_PLACE_NOT_VERIFIED: "코트를 확인할 수 없어요. 다시 검색해 주세요.",
  COURT_NOT_FOUND: "코트를 확인할 수 없어요. 다시 검색해 주세요.",
  COURT_UNSUPPORTED_AREA: "아직 서비스하지 않는 지역의 코트예요.",
};

// 만료됐거나 수락된 뒤 취소된 제안은 다시 보낼 수 있어 막지 않습니다.
const BLOCKED_MESSAGES: Partial<
  Record<SentProposal["proposalStatus"], string>
> = {
  PENDING: PROPOSAL_ERROR_MESSAGES.PROPOSAL_DUPLICATED,
  REJECTED: PROPOSAL_ERROR_MESSAGES.PROPOSAL_REJECTED,
};

// 내가 연 매치가 화면의 목록과 달라져 다시 불러와야 하는 이유입니다.
const MATCHES_CHANGED_CODES = [
  "MATCH_NOT_RECRUITING",
  "MATCH_RECRUITMENT_CLOSED",
  "MATCH_NOT_FOUND",
  "MATCH_DUPLICATED",
  "PROPOSAL_DUPLICATED",
  "PROPOSAL_REJECTED",
];

export function getProposalFailure(error: unknown) {
  const code = (error instanceof ApiError && error.code) || "";
  return {
    message:
      PROPOSAL_ERROR_MESSAGES[code] ??
      "제안 전송 여부를 확인하지 못했어요. 다시 확인해 주세요.",
    matchesChanged: MATCHES_CHANGED_CODES.includes(code),
  };
}
