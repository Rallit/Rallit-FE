import type {
  EndedApplication,
  PendingApplication,
  ScheduleMatch,
} from "@/features/match-schedule/schedule";

// 기준일: 2026-11-23(월). 시안의 11월 샘플과 같은 주간이고, 날짜·요일·D-n은 서로 맞춰 둡니다.
const COURT = "망원유수지 테니스장";

export const mockScheduleMatches: ScheduleMatch[] = [
  {
    matchId: 1,
    isHost: false,
    matchStatus: "RECRUITING",
    startsAt: "2026-11-24T14:00:00+09:00",
    courtName: COURT,
    matchTypes: ["MIXED_DOUBLES"],
    participationFee: 20000,
    currentParticipantCount: 2,
    capacity: 4,
    daysUntil: 1,
  },
  {
    matchId: 2,
    isHost: true,
    matchStatus: "RECRUITING",
    startsAt: "2026-11-25T14:00:00+09:00",
    courtName: COURT,
    matchTypes: ["MIXED_DOUBLES"],
    participationFee: 20000,
    currentParticipantCount: 2,
    capacity: 4,
  },
  {
    matchId: 3,
    isHost: true,
    matchStatus: "CONFIRMED",
    startsAt: "2026-11-25T18:00:00+09:00",
    courtName: COURT,
    matchTypes: ["MIXED_DOUBLES"],
    participationFee: 20000,
    currentParticipantCount: 4,
    capacity: 4,
    daysUntil: 2,
  },
  {
    matchId: 4,
    isHost: false,
    matchStatus: "CONFIRMED",
    startsAt: "2026-11-27T14:00:00+09:00",
    courtName: COURT,
    matchTypes: ["MIXED_DOUBLES"],
    participationFee: 20000,
    currentParticipantCount: 4,
    capacity: 4,
    daysUntil: 4,
  },
];

export const mockPendingApplications: PendingApplication[] = [
  {
    applicationId: 101,
    applicationStatus: "PAYMENT_PENDING",
    startsAt: "2026-11-26T19:00:00+09:00",
    courtName: "망원한강공원 테니스장",
    matchTypes: ["MIXED_DOUBLES"],
    participationFee: 20000,
  },
  {
    applicationId: 102,
    applicationStatus: "PENDING",
    startsAt: "2026-11-27T14:00:00+09:00",
    courtName: COURT,
    matchTypes: ["MIXED_DOUBLES"],
    participationFee: 20000,
  },
  {
    applicationId: 103,
    applicationStatus: "PENDING",
    startsAt: "2026-11-28T10:00:00+09:00",
    courtName: COURT,
    matchTypes: ["MIXED_DOUBLES"],
    participationFee: 20000,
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
