import type {
  EndedApplication,
  PendingApplication,
} from "@/features/match-schedule/schedule";

const COURT = "망원유수지 테니스장";

export const mockPendingApplications: PendingApplication[] = [
  {
    applicationId: 101,
    applicationStatus: "PAYMENT_PENDING",
    matchStatus: "RECRUITING",
    startsAt: "2026-11-26T19:00:00+09:00",
    courtName: "망원한강공원 테니스장",
    matchTypes: ["MIXED_DOUBLES"],
    participationFee: 20000,
    currentParticipantCount: 2,
    capacity: 4,
    minNtrp: 2.0,
    maxNtrp: null,
    areaName: "서초구",
  },
  {
    applicationId: 102,
    applicationStatus: "PENDING",
    matchStatus: "RECRUITING",
    startsAt: "2026-11-27T14:00:00+09:00",
    courtName: COURT,
    matchTypes: ["MIXED_DOUBLES"],
    participationFee: 20000,
    currentParticipantCount: 2,
    capacity: 4,
    minNtrp: 2.0,
    maxNtrp: null,
    areaName: "서초구",
  },
  {
    applicationId: 103,
    applicationStatus: "PENDING",
    matchStatus: "RECRUITING",
    startsAt: "2026-11-28T10:00:00+09:00",
    courtName: COURT,
    matchTypes: ["MIXED_DOUBLES"],
    participationFee: 20000,
    currentParticipantCount: 2,
    capacity: 4,
    minNtrp: 2.0,
    maxNtrp: null,
    areaName: "서초구",
  },
];

export const mockEndedApplications: EndedApplication[] = [
  {
    applicationId: 201,
    applicationStatus: "REJECTED",
    startsAt: "2026-11-26T20:00:00+09:00",
    courtName: "양재 시민의숲 테니스장",
  },
  {
    applicationId: 202,
    applicationStatus: "EXPIRED",
    startsAt: "2026-11-24T19:00:00+09:00",
    courtName: "망원한강공원 테니스장",
  },
  {
    applicationId: 203,
    applicationStatus: "CANCELED",
    startsAt: "2026-11-22T09:00:00+09:00",
    courtName: "반포종합운동장",
  },
];
