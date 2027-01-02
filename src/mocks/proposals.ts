import type { HostMatchUser } from "@/apis/hostMatches.types";
import type { MatchListItem } from "@/apis/matches.types";
import type {
  ProposableMatch,
  ReceivedProposal,
  SentProposal,
  SentProposalPage,
} from "@/apis/proposals.types";

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

// 시작 시각이 지나지 않도록 조회할 때마다 오늘을 기준으로 만듭니다.
function createMockMatch(
  matchId: number,
  daysLater: number,
  currentParticipantCount: number,
): MatchListItem {
  // UTC 05시는 한국 시각 14시입니다.
  const today = Math.floor(Date.now() / DAY_MS) * DAY_MS + 5 * HOUR_MS;
  const startsAt = today + daysLater * DAY_MS;

  return {
    matchId,
    matchStatus: "RECRUITING",
    matchTypes: ["MIXED_DOUBLES"],
    startsAt: new Date(startsAt).toISOString(),
    endsAt: new Date(startsAt + 2 * HOUR_MS).toISOString(),
    courtName: "망원유수지 테니스장",
    areaCode: "11440",
    areaName: "마포구",
    courtThumbnailUrl: null,
    participationFee: 20000,
    paymentAmount: 21000,
    minNtrp: 2,
    maxNtrp: null,
    currentParticipantCount,
    capacity: 4,
    sameGenderOnly: false,
    hostGender: null,
    ranked: false,
  };
}

// 은구(11)와 백핸드연습(13)에게 제안할 수 없는 매치와 이유입니다.
const MOCK_BLOCK_REASONS: Record<string, string> = {
  "11/201": "PROPOSAL_DUPLICATED",
  "11/202": "RECIPIENT_ALREADY_APPLIED",
  "13/202": "PROPOSAL_REJECTED",
};

export function createMockProposableMatches(
  recipientUserId: number,
): ProposableMatch[] {
  return [2, 3, 4, 2].map((participantCount, index) => {
    const match = createMockMatch(201 + index, index + 2, participantCount);
    const isFull = match.currentParticipantCount === match.capacity;

    return {
      ...match,
      proposalBlockReason: isFull
        ? "RECRUITMENT_FULL"
        : (MOCK_BLOCK_REASONS[`${recipientUserId}/${match.matchId}`] ?? null),
    };
  });
}

function createMockUser(userId: number, nickname: string): HostMatchUser {
  return {
    userId,
    nickname,
    profileImageUrl: null,
    gender: "MALE",
    ntrp: 3,
    experienceYears: 3,
  };
}

// 새로고침하기 전까지 답한 제안을 기억합니다.
const acceptedIds = new Set<number>();
const rejectedIds = new Set<number>();

// 수락하면 입금을 기다리는 목 신청(101)으로 이어집니다.
export function acceptMockProposal(proposalId: number) {
  acceptedIds.add(proposalId);
  return 101;
}

export function rejectMockProposal(proposalId: number) {
  rejectedIds.add(proposalId);
}

export function cancelMockProposalRejection(proposalId: number) {
  rejectedIds.delete(proposalId);
}

// 마지막 제안은 만료돼 목록과 건수에 나오지 않습니다.
export function createMockReceivedProposals(): ReceivedProposal[] {
  const proposals = [
    { minutes: 3, message: "캔볼 제가 챙겨요~", ranked: true, count: 4 },
    { minutes: 45, message: null, ranked: false, count: 3 },
    { minutes: 10 * 60, message: null, ranked: false, count: 2 },
    {
      minutes: 22 * 60,
      message: "안녕하세요 마포 살아서 제안 보내요",
      ranked: false,
      count: 1,
    },
    { minutes: -10, message: null, ranked: false, count: 2 },
  ];

  return proposals.map(({ minutes, message, ranked, count }, index) => {
    const proposalId = 401 + index;
    const proposer = {
      ...createMockUser(301 + index, `제안한 사람 ${index + 1}`),
      ageGroup: "TWENTIES" as const,
    };

    return {
      proposalId,
      proposalStatus:
        minutes <= 0
          ? "EXPIRED"
          : acceptedIds.has(proposalId)
            ? "ACCEPTED"
            : rejectedIds.has(proposalId)
              ? "REJECTED"
              : "PENDING",
      message,
      replyDueAt: new Date(Date.now() + minutes * MINUTE_MS).toISOString(),
      proposer,
      match: { ...createMockMatch(501 + index, index + 2, count), ranked },
      participants: Array.from({ length: count }, (_, order) => ({
        userId: order === 0 ? proposer.userId : 600 + order,
        profileImageUrl: null,
      })),
    };
  });
}

// 은구에게는 답을 기다리는 제안이, 백핸드연습에게는 거절된 제안이 있습니다.
function createMockSentProposals(): SentProposal[] {
  const proposals = [
    [11, "은구", 201, "PENDING"],
    [13, "백핸드연습", 202, "REJECTED"],
    [101, "추천 플레이어 1", 701, "ACCEPTED"],
    [102, "추천 플레이어 2", 702, "EXPIRED"],
    [103, "추천 플레이어 3", 703, "PENDING"],
    [104, "추천 플레이어 4", 704, "ACCEPTED"],
    [105, "추천 플레이어 5", 705, "REJECTED"],
    [106, "추천 플레이어 6", 706, "EXPIRED"],
  ] as const;

  return proposals.map(([userId, nickname, matchId, status], index) => ({
    proposalId: 801 + index,
    proposalStatus: status,
    message: null,
    replyDueAt: new Date(Date.now() + DAY_MS).toISOString(),
    recipient: createMockUser(userId, nickname),
    match: createMockMatch(matchId, index + 2, 2),
  }));
}

export function createMockSentProposalPage(
  page: number,
  size: number,
): SentProposalPage {
  const proposals = createMockSentProposals();
  const start = page * size;

  return {
    items: proposals.slice(start, start + size),
    hasNext: start + size < proposals.length,
    totalElements: proposals.length,
  };
}
