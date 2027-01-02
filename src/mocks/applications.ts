import type {
  ApplicationDetail,
  ApplicationExpireReason,
  MyApplication,
} from "@/apis/applications.types";
import { ApiError } from "@/apis/client";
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
    ranked: false,
    ...sample,
  };
}

// 취소한 결과가 목록과 상세에 남도록 한 번만 만든다.
// 매치 ID는 호스트 목 매치(2, 3, 5)와 겹치지 않게 둔다.
const mockApplications: MyApplication[] = [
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
  createApplication({
    applicationId: 108,
    applicationStatus: "PAYMENT_PENDING",
    matchId: 16,
    startsAt: mockDateTime(6, 18),
    paymentDueAt: mockDateTime(5, 18),
  }),
  // 경기 제안을 수락해 생긴 신청
  createApplication({
    applicationId: 109,
    applicationStatus: "PAYMENT_PENDING",
    matchId: 17,
    startsAt: mockDateTime(7, 14),
    paymentDueAt: mockDateTime(6, 14),
  }),
];

// 서버처럼 최근에 끝난 신청부터 둔다.
const mockClosedApplications: MyApplication[] = [
  createApplication({
    applicationId: 204,
    applicationStatus: "CANCELED",
    cancelReason: "MATCH_CANCELED",
    matchId: 15,
    matchStatus: "CANCELED",
    startsAt: mockDateTime(2, 10),
    closedAt: mockDateTime(-1, 18),
    courtName: "목동 테니스장",
  }),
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
    applicationId: 205,
    applicationStatus: "EXPIRED",
    matchId: 18,
    startsAt: mockDateTime(2, 14),
    closedAt: mockDateTime(-2, 18),
    courtName: "난지 테니스장",
  }),
  createApplication({
    applicationId: 206,
    applicationStatus: "EXPIRED",
    matchId: 19,
    startsAt: mockDateTime(2, 16),
    closedAt: mockDateTime(-2, 17),
    courtName: "월드컵공원 테니스장",
  }),
  createApplication({
    applicationId: 207,
    applicationStatus: "EXPIRED",
    matchId: 20,
    startsAt: mockDateTime(2, 18),
    closedAt: mockDateTime(-2, 16),
    courtName: "효창공원 테니스장",
  }),
  createApplication({
    applicationId: 208,
    applicationStatus: "EXPIRED",
    matchId: 21,
    startsAt: mockDateTime(2, 12),
    closedAt: mockDateTime(-2, 15),
    courtName: "잠실 테니스장",
  }),
  createApplication({
    applicationId: 209,
    applicationStatus: "EXPIRED",
    matchId: 22,
    startsAt: mockDateTime(2, 20),
    closedAt: mockDateTime(-2, 14),
    courtName: "장충 테니스장",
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

export function getMockMyApplications(): MyApplication[] {
  return structuredClone(mockApplications);
}

export function getMockClosedApplications(): MyApplication[] {
  return structuredClone(mockClosedApplications);
}

function notFound() {
  return new ApiError("api", "참가 신청 내역을 찾을 수 없습니다.", {
    status: 404,
    code: "APPLICATION_NOT_FOUND",
  });
}

// 결제 정보를 입력한 신청의 이름과 입금자명. 106은 입력을 마친 상태로 둔다.
const mockPayers = new Map<
  number,
  { payerName: string; depositorName: string }
>([[106, { payerName: "홍길동", depositorName: "홍길동" }]]);

// 자리가 찬 신청. 106은 결제 정보 입력 후, 108은 입력 전이다.
const mockFullSeatIds = new Set([106, 108]);
// 입금 완료를 알리면 만료되는 신청. 107은 화면을 보는 사이에 자리가 찬다.
const mockExpiringIds = new Set([106, 107]);

const mockExpirations = new Map<
  number,
  { reason: ApplicationExpireReason; paymentReportedAt?: string }
>([
  [202, { reason: "RECRUITMENT_FILLED" }],
  [
    205,
    {
      reason: "RECRUITMENT_FILLED_AFTER_REPORT",
      paymentReportedAt: mockDateTime(-2, 14),
    },
  ],
  [206, { reason: "ACCEPT_DUE_PASSED" }],
  [207, { reason: "PAYMENT_DUE_PASSED" }],
  [208, { reason: "CONFIRMED_WITH_CURRENT_PLAYERS" }],
  [209, { reason: "PAYMENT_NOT_RECEIVED" }],
]);

function toDetail(item: MyApplication): ApplicationDetail {
  const status = item.applicationStatus;
  const expiration = mockExpirations.get(item.applicationId);
  const paymentAmount = item.participationFee + 1000;
  const accepted =
    status === "PAYMENT_PENDING" ||
    status === "PAYMENT_REPORTED" ||
    status === "CONFIRMED" ||
    // 수락된 뒤 만료된 신청에도 수락 시각이 남는다.
    (status === "EXPIRED" && expiration?.reason !== "ACCEPT_DUE_PASSED");
  const host = { userId: 1, nickname: "호스트 A", profileImageUrl: null };

  return {
    applicationId: item.applicationId,
    status,
    appliedAt: item.appliedAt,
    ...(item.applicationId === 109 && { proposedAt: item.appliedAt }),
    // 만료된 신청은 만료 시각(2일 전)보다 먼저 수락한 것으로 둔다.
    ...(accepted && {
      acceptedAt: mockDateTime(status === "EXPIRED" ? -2 : -1, 12),
    }),
    ...(status === "CONFIRMED" && {
      paymentConfirmedAt: mockDateTime(-1, 15),
      participants: [
        { ...host, gender: "MALE" as const, ntrp: 3, host: true },
        {
          userId: 10,
          nickname: "신청자 A",
          profileImageUrl: null,
          gender: "FEMALE" as const,
          ntrp: 3,
          host: false,
        },
      ],
    }),
    match: {
      matchId: item.matchId,
      status: item.matchStatus,
      matchTypes: [...item.matchTypes],
      startsAt: item.startsAt,
      endsAt: item.endsAt,
      participationFee: item.participationFee,
      paymentAmount,
      recruitmentDeadline: item.startsAt,
      maleRecruitCount: 2,
      femaleRecruitCount: 2,
      court: {
        courtId: 1,
        name: item.courtName,
        address: item.courtAddress,
        latitude: 37.5551,
        longitude: 126.8958,
        courtNumber: item.courtNumber,
      },
      cancellation:
        item.matchStatus === "CANCELED"
          ? {
              reason: "WEATHER",
              detail: null,
              canceledAt: item.closedAt ?? mockDateTime(-1, 18),
            }
          : null,
    },
    host: { ...host, ntrp: 3 },
    ...((status === "PAYMENT_PENDING" || status === "PAYMENT_REPORTED") && {
      payment: {
        amount: paymentAmount,
        paymentDueAt: item.paymentDueAt ?? mockDateTime(1, 12),
        bankName: "카카오뱅크",
        accountNumber: "3333-01-1234567",
        accountHolder: "랠릿",
        ...(status === "PAYMENT_PENDING" && {
          seatAvailable: !mockFullSeatIds.has(item.applicationId),
        }),
        ...mockPayers.get(item.applicationId),
        ...(status === "PAYMENT_REPORTED" && {
          payerName: "홍길동",
          payerPhone: "01012345678",
          depositorName: "홍길동",
          ...mockPayers.get(item.applicationId),
          paymentReportedAt: mockDateTime(-1, 14),
        }),
      },
    }),
    ...(expiration && {
      expiration: { ...expiration, expiredAt: item.closedAt ?? "" },
    }),
    ...(status === "CANCELED" && {
      cancellation: {
        ...(item.cancelReason && { reason: item.cancelReason }),
        canceledAt: item.closedAt ?? mockDateTime(-1, 12),
      },
    }),
  };
}

export function getMockApplicationDetail(applicationId: number) {
  const item = [...mockApplications, ...mockClosedApplications].find(
    (application) => application.applicationId === applicationId,
  );
  if (!item) throw notFound();
  return toDetail(item);
}

// 진행 중인 신청을 끝난 신청으로 옮긴다.
function closeMockApplication(
  applicationId: number,
  applicationStatus: "CANCELED" | "EXPIRED",
) {
  const index = mockApplications.findIndex(
    (application) => application.applicationId === applicationId,
  );
  if (index < 0) throw notFound();

  const [application] = mockApplications.splice(index, 1);
  mockClosedApplications.unshift({
    ...application,
    applicationStatus,
    cancelReason: null,
    closedAt: new Date().toISOString(),
    paymentDueAt: null,
  });
}

export function cancelMockApplication(applicationId: number) {
  closeMockApplication(applicationId, "CANCELED");
}

function findPaymentPending(applicationId: number) {
  const item = mockApplications.find(
    (application) => application.applicationId === applicationId,
  );
  if (!item) throw notFound();
  if (item.applicationStatus !== "PAYMENT_PENDING") {
    throw new ApiError("api", "입금을 기다리는 참가 신청이 아닙니다.", {
      status: 409,
      code: "PAYMENT_NOT_PENDING",
    });
  }
  return item;
}

export function submitMockPaymentInfo(applicationId: number, name: string) {
  findPaymentPending(applicationId);
  mockPayers.set(applicationId, { payerName: name, depositorName: name });
}

function getMockPayer(applicationId: number) {
  const payer = mockPayers.get(applicationId);
  if (!payer) {
    throw new ApiError("api", "결제 정보를 먼저 입력해주세요.", {
      status: 409,
      code: "PAYMENT_INFO_REQUIRED",
    });
  }
  return payer;
}

export function changeMockDepositorName(
  applicationId: number,
  depositorName: string,
) {
  findPaymentPending(applicationId);
  mockPayers.set(applicationId, {
    ...getMockPayer(applicationId),
    depositorName,
  });
}

export function reportMockPayment(applicationId: number) {
  const item = findPaymentPending(applicationId);
  getMockPayer(applicationId);
  if (mockExpiringIds.has(applicationId)) {
    mockExpirations.set(applicationId, {
      reason: "RECRUITMENT_FILLED_AFTER_REPORT",
      paymentReportedAt: new Date().toISOString(),
    });
    closeMockApplication(applicationId, "EXPIRED");
    return { status: "EXPIRED" as const };
  }
  item.applicationStatus = "PAYMENT_REPORTED";
  return { status: item.applicationStatus };
}
