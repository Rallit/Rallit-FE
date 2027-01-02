import type {
  PastMatch,
  PastMatchFilter,
  PastMatchPage,
} from "@/apis/matches.types";
import { mockDateTime } from "@/mocks/date";

type Sample = Omit<PastMatch, "match"> & {
  matchId: number;
  daysAgo: number;
  hour?: number;
  courtName?: string;
};

// 취소된 매치는 참가 신청과 호스트 매치의 목 데이터로 이어진다.
const samples: Sample[] = [
  {
    matchId: 15,
    result: "CANCELED",
    hosted: false,
    applicationId: 204,
    daysAgo: -2,
    hour: 10,
    courtName: "목동 테니스장",
  },
  {
    matchId: 16,
    result: "CANCELED",
    hosted: true,
    applicationId: null,
    daysAgo: 5,
  },
  // 이어서 조회를 확인할 수 있게 한 페이지보다 많이 둔다.
  ...Array.from({ length: 24 }, (_, index) => {
    const hosted = index % 4 === 0;
    return {
      matchId: 101 + index,
      result: "COMPLETED" as const,
      hosted,
      applicationId: hosted ? null : 1001 + index,
      daysAgo: 7 + index * 3,
    };
  }),
];

function toPastMatch({
  matchId,
  daysAgo,
  hour = 14,
  courtName = "망원유수지 테니스장",
  ...sample
}: Sample): PastMatch {
  return {
    ...sample,
    match: {
      matchId,
      matchStatus: sample.result === "CANCELED" ? "CANCELED" : "CONFIRMED",
      matchTypes: ["MIXED_DOUBLES"],
      startsAt: mockDateTime(-daysAgo, hour),
      endsAt: mockDateTime(-daysAgo, hour + 2),
      courtName,
      areaCode: null,
      areaName: null,
      courtThumbnailUrl: null,
      participationFee: 20000,
      paymentAmount: 21000,
      minNtrp: 2,
      maxNtrp: null,
      currentParticipantCount: 4,
      capacity: 4,
      sameGenderOnly: false,
      hostGender: null,
      ranked: false,
    },
  };
}

export function getMockPastMatches(
  filter: PastMatchFilter,
  page: number,
  size: number,
): PastMatchPage {
  const filtered = samples.filter(
    ({ result, hosted }) =>
      filter === "ALL" || (filter === "HOSTED" ? hosted : result === filter),
  );
  const end = (page + 1) * size;
  return {
    items: filtered.slice(page * size, end).map(toPastMatch),
    page,
    hasNext: end < filtered.length,
    totalElements: filtered.length,
  };
}
