import type { MatchListItem } from "@/apis/matches.types";
import type { SentProposal } from "@/apis/proposals.types";

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

// 은구에게는 답을 기다리는 제안이, 백핸드연습에게는 거절된 제안이 있습니다.
export const mockSentProposals: SentProposal[] = [
  {
    proposalStatus: "PENDING",
    recipient: { userId: 11 },
    match: { matchId: 201 },
  },
  {
    proposalStatus: "REJECTED",
    recipient: { userId: 13 },
    match: { matchId: 202 },
  },
];

// 시작 시각이 지나지 않도록 조회할 때마다 오늘을 기준으로 만듭니다.
export function createMockProposableMatches(): MatchListItem[] {
  // UTC 05시는 한국 시각 14시입니다.
  const today = Math.floor(Date.now() / DAY_MS) * DAY_MS + 5 * HOUR_MS;

  // 마지막 매치는 자리가 모두 찬 매치입니다.
  return [2, 3, 4].map((participantCount, index): MatchListItem => {
    const startsAt = today + (index + 2) * DAY_MS;
    return {
      matchId: 201 + index,
      matchStatus: "RECRUITING",
      matchTypes: ["MIXED_DOUBLES"],
      startsAt: new Date(startsAt).toISOString(),
      endsAt: new Date(startsAt + 2 * HOUR_MS).toISOString(),
      courtName: "망원유수지 테니스장",
      areaCode: "11440",
      areaName: "마포구",
      courtThumbnailUrl: null,
      participationFee: 20000,
      minNtrp: 2,
      maxNtrp: null,
      currentParticipantCount: participantCount,
      capacity: 4,
      sameGenderOnly: false,
      hostGender: null,
      ranked: false,
    };
  });
}
