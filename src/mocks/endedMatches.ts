import type { FinishedMatch, MatchListItem } from "@/apis/matches.types";

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;

type Sample = Partial<MatchListItem> &
  Pick<MatchListItem, "courtName" | "matchTypes"> & { remainingMs: number };

const samples: Sample[] = [
  {
    remainingMs: 3 * MINUTE_MS,
    courtName: "반포종합운동장 테니스장 1코트",
    matchTypes: ["DOUBLES"],
    sameGenderOnly: true,
    hostGender: "MALE",
    minNtrp: 3,
  },
  {
    remainingMs: HOUR_MS + 2 * MINUTE_MS,
    courtName: "올림픽공원 테니스경기장 실외 보조 12코트",
    matchTypes: ["MIXED_DOUBLES"],
    minNtrp: 2.5,
    maxNtrp: 3.5,
  },
  {
    remainingMs: 52 * HOUR_MS + 32 * MINUTE_MS,
    courtName: "양재 테니스장 3코트",
    matchTypes: ["SINGLES", "RALLY"],
  },
];

// 다시 조회해도 마감 시각이 밀리지 않도록 한 번만 만든다.
let cached: FinishedMatch[] | undefined;

export function getMockFinishedMatches(): FinishedMatch[] {
  return (cached ??= samples.map(({ remainingMs, ...match }, index) => {
    const confirmAt = Date.now() + remainingMs;
    const endsAt = confirmAt - 72 * HOUR_MS;
    const startsAt = endsAt - 2 * HOUR_MS;

    return {
      resultConfirmAt: new Date(confirmAt).toISOString(),
      match: {
        matchId: index + 1,
        matchStatus: "CONFIRMED",
        startsAt: new Date(startsAt - (startsAt % HOUR_MS)).toISOString(),
        endsAt: new Date(endsAt).toISOString(),
        areaCode: null,
        areaName: null,
        courtThumbnailUrl: null,
        participationFee: 20000,
        paymentAmount: 21000,
        minNtrp: null,
        maxNtrp: null,
        currentParticipantCount: 4,
        capacity: 4,
        sameGenderOnly: false,
        hostGender: null,
        ranked: false,
        ...match,
      },
    };
  }));
}
