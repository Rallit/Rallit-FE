import { ApiError } from "@/apis/client";
import type { PlayerProfile } from "@/apis/players.types";
import type { ProposableMatch, ReceivedProposal } from "@/apis/proposals.types";
import { toHomeMatch } from "@/features/home/matches";
import { formatExperience } from "@/features/match-detail/format";
import { GENDER_LABELS } from "@/features/match-schedule/hostMatch";

export const RECEIVED_PROPOSALS_PATH = "/players/proposals/received";

const AGE_GROUP_LABELS: Record<PlayerProfile["ageGroup"], string> = {
  TEENS: "10대",
  TWENTIES: "20대",
  THIRTIES: "30대",
  FORTIES: "40대",
  FIFTIES: "50대",
  SIXTIES_OR_OLDER: "60대 이상",
};

// NTRP는 화면에 따라 "2.0" 같은 문자열이나 2 같은 숫자로 옵니다.
export function formatPlayerSkill({
  experienceYears,
  ntrp,
}: {
  experienceYears: number | null;
  ntrp: PlayerProfile["ntrp"] | number;
}) {
  const level = typeof ntrp === "number" ? ntrp.toFixed(1) : ntrp;
  return `${formatExperience(experienceYears)}, NTRP ${level}`;
}

export function formatPlayerProfile({
  gender,
  ageGroup,
}: Pick<PlayerProfile, "gender" | "ageGroup">) {
  return `${GENDER_LABELS[gender]}, ${AGE_GROUP_LABELS[ageGroup]}`;
}

export function formatReplyTimeLeft(replyDueAt: string, now: number) {
  const remaining = (Date.parse(replyDueAt) - now) / (60 * 1000);
  const minutes = Math.max(1, Math.floor(remaining));
  const urgent = minutes < 60;

  return {
    label: urgent
      ? `${minutes}분 남음`
      : `${Math.floor(minutes / 60)}시간 남음`,
    urgent,
  };
}

const MATCH_CANCELED_MESSAGE = "매치가 취소됐어요.";
const MATCH_CLOSED_MESSAGE = "모집이 종료된 매치예요.";

// 매치 때문에 수락할 수 없는 오류입니다. 자리가 찬 경우 등은 제안 상태가 바뀌지 않아 코드로 구분합니다.
const MATCH_ENDED_MESSAGES: Record<string, string> = {
  MATCH_CANCELED: MATCH_CANCELED_MESSAGE,
  MATCH_NOT_RECRUITING: MATCH_CLOSED_MESSAGE,
  MATCH_RECRUITMENT_CLOSED: MATCH_CLOSED_MESSAGE,
  RECRUITMENT_FULL: MATCH_CLOSED_MESSAGE,
};

type EndedProposalCopy = { title: string; description?: string };

const EXPIRED_TITLE = "이미 만료된 제안이에요.";

// 오류만으로 이유를 알 수 없으면 undefined입니다. 이때는 제안의 상태를 확인합니다.
export function getReplyErrorCopy(
  error: unknown,
): EndedProposalCopy | undefined {
  const code = (error instanceof ApiError && error.code) || "";
  const description = MATCH_ENDED_MESSAGES[code];
  return description ? { title: EXPIRED_TITLE, description } : undefined;
}

// 더 이상 답할 수 없는 제안의 안내입니다.
export function getEndedProposalCopy(
  proposal: ReceivedProposal | undefined,
): EndedProposalCopy {
  // 임시 문구: 상태를 확인하지 못했거나, 이미 신청한 매치처럼 문구가 정해지지 않은 경우입니다.
  if (!proposal || proposal.proposalStatus === "PENDING") {
    return { title: "더 이상 답할 수 없는 제안이에요." };
  }
  if (proposal.proposalStatus !== "EXPIRED") {
    return {
      title: "이미 답한 제안이에요.",
      description: "해당 제안에 답장을 보냈어요",
    };
  }

  // 매치가 취소되거나 확정돼도 제안이 만료됩니다.
  const { matchStatus } = proposal.match;
  if (matchStatus === "RECRUITING") {
    return { title: EXPIRED_TITLE, description: "답장 기한이 지났어요." };
  }
  return {
    title: EXPIRED_TITLE,
    description:
      matchStatus === "CANCELED"
        ? MATCH_CANCELED_MESSAGE
        : MATCH_CLOSED_MESSAGE,
  };
}

// 이 플레이어에게 제안할 수 없는 매치에는 눌렀을 때 보여 줄 이유를 붙입니다.
export function toProposalMatches(matches: readonly ProposableMatch[]) {
  return matches.map(({ proposalBlockReason: reason, ...match }) => ({
    matchId: match.matchId,
    card: {
      ...toHomeMatch(match),
      region: match.areaName ?? undefined,
      price: match.participationFee, // 내가 연 매치라 수수료를 넣지 않습니다.
    },
    blockedMessage: reason
      ? (BLOCKED_CARD_MESSAGES[reason] ?? PROPOSAL_ERROR_MESSAGES[reason])
      : undefined,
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

// 카드를 눌렀을 때는 전송 실패 문구 대신 이 문구를 보여 줍니다.
const BLOCKED_CARD_MESSAGES: Record<string, string> = {
  PROPOSAL_DUPLICATED: "이미 제안한 매치예요",
  RECIPIENT_ALREADY_APPLIED: "이미 참가 중이에요",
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
