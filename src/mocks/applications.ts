import type { MyApplication } from "@/apis/applications.types";
import { mockDateTime } from "@/mocks/date";

type Sample = Pick<
  MyApplication,
  "applicationId" | "applicationStatus" | "matchId" | "startsAt"
> &
  Partial<MyApplication>;

function createApplication(sample: Sample): MyApplication {
  return {
    cancelReason: null,
    appliedAt: mockDateTime(-2, 10),
    closedAt: null,
    matchStatus: "RECRUITING",
    matchTypes: ["MIXED_DOUBLES"],
    // 목 경기는 모두 2시간이다.
    endsAt: new Date(
      Date.parse(sample.startsAt) + 2 * 60 * 60 * 1000,
    ).toISOString(),
    courtName: "망원유수지 테니스장",
    courtAddress: "서울 마포구 망원동",
    courtNumber: "3",
    areaName: "마포구",
    courtThumbnailUrl: null,
    participationFee: 20000,
    minNtrp: 2,
    maxNtrp: null,
    currentParticipantCount: 2,
    capacity: 4,
    paymentDueAt: null,
    ...sample,
  };
}

// 매치 ID는 호스트 목 매치(2, 3, 5)와 겹치지 않게 둔다.
export function getMockMyApplications(): MyApplication[] {
  return [
    createApplication({
      applicationId: 100,
      applicationStatus: "CONFIRMED",
      matchId: 1,
      startsAt: mockDateTime(1, 14),
    }),
    createApplication({
      applicationId: 101,
      applicationStatus: "PAYMENT_PENDING",
      matchId: 6,
      startsAt: mockDateTime(3, 19),
      paymentDueAt: mockDateTime(2, 19),
    }),
    createApplication({
      applicationId: 104,
      applicationStatus: "PAYMENT_REPORTED",
      matchId: 7,
      startsAt: mockDateTime(4, 10),
      paymentDueAt: mockDateTime(3, 10),
    }),
    createApplication({
      applicationId: 102,
      applicationStatus: "PENDING",
      matchId: 8,
      startsAt: mockDateTime(4, 14),
    }),
    createApplication({
      applicationId: 105,
      applicationStatus: "CONFIRMED",
      matchId: 4,
      matchStatus: "CONFIRMED",
      startsAt: mockDateTime(4, 18),
      currentParticipantCount: 4,
    }),
    createApplication({
      applicationId: 103,
      applicationStatus: "PENDING",
      matchId: 9,
      startsAt: mockDateTime(5, 10),
    }),
    // 결제 대기 펼치기를 확인할 수 있게 3건을 둔다.
    createApplication({
      applicationId: 106,
      applicationStatus: "PAYMENT_PENDING",
      matchId: 13,
      startsAt: mockDateTime(5, 14),
      paymentDueAt: mockDateTime(4, 14),
    }),
    createApplication({
      applicationId: 107,
      applicationStatus: "PAYMENT_PENDING",
      matchId: 14,
      startsAt: mockDateTime(6, 14),
      paymentDueAt: mockDateTime(5, 14),
    }),
  ];
}

export function getMockClosedApplications(): MyApplication[] {
  return [
    createApplication({
      applicationId: 201,
      applicationStatus: "REJECTED",
      matchId: 10,
      startsAt: mockDateTime(3, 20),
      closedAt: mockDateTime(-1, 12),
      courtName: "양재 시민의숲 테니스장",
    }),
    createApplication({
      applicationId: 202,
      applicationStatus: "EXPIRED",
      matchId: 11,
      startsAt: mockDateTime(1, 19),
      closedAt: mockDateTime(-2, 19),
      courtName: "망원한강공원 테니스장",
    }),
    createApplication({
      applicationId: 203,
      applicationStatus: "CANCELED",
      cancelReason: "SCHEDULE_CONFLICT",
      matchId: 12,
      startsAt: mockDateTime(-1, 9),
      closedAt: mockDateTime(-3, 9),
      courtName: "반포종합운동장",
    }),
  ];
}
