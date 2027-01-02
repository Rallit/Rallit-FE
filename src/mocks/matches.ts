import type { MatchListItem, MatchListPage } from "@/apis/matches.types";

const formats: Pick<
  MatchListItem,
  "matchTypes" | "sameGenderOnly" | "hostGender"
>[] = [
  { matchTypes: ["DOUBLES"], sameGenderOnly: false, hostGender: null },
  { matchTypes: ["DOUBLES"], sameGenderOnly: true, hostGender: "MALE" },
  { matchTypes: ["DOUBLES"], sameGenderOnly: true, hostGender: "FEMALE" },
  {
    matchTypes: ["MIXED_DOUBLES"],
    sameGenderOnly: false,
    hostGender: null,
  },
  {
    matchTypes: ["SINGLES", "RALLY", "DOUBLES"],
    sameGenderOnly: true,
    hostGender: "FEMALE",
  },
];

const items = formats.map((format, index): MatchListItem => ({
  ...format,
  matchId: index + 1,
  matchStatus: "RECRUITING",
  startsAt: "2026-12-23T05:00:00Z",
  endsAt: "2026-12-23T07:00:00Z",
  courtName: `반포종합운동장 테니스장 ${index + 1}코트`,
  areaCode: null,
  areaName: null,
  courtThumbnailUrl: null,
  participationFee: 20000,
  paymentAmount: 21000,
  minNtrp: 3,
  maxNtrp: null,
  currentParticipantCount: 2,
  capacity: 4,
  ranked: index === 0,
}));

export const mockMatchListPage: MatchListPage = {
  items,
  page: 0,
  size: 20,
  hasNext: false,
  totalElements: items.length,
};
