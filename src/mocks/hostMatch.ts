import { ApiError } from "@/apis/client";
import type {
  HostMatchCancelRequest,
  HostMatchManage,
  HostMatchUser,
  HostPendingApplication,
} from "@/apis/hostMatches.types";
import type { MatchListItem } from "@/apis/matches.types";
import { mockDateTime } from "@/mocks/date";

function createUser(
  userId: number,
  nickname: string,
  gender: HostMatchUser["gender"],
): HostMatchUser {
  return {
    userId,
    nickname,
    profileImageUrl: null,
    gender,
    ntrp: 3,
    experienceYears: 3,
  };
}

const host = createUser(1, "호스트 A", "MALE");
const base = {
  courtName: "망원유수지 테니스장",
  courtNumber: "3",
  // 마감 때문에 수락과 연장이 막히지 않도록 먼 미래로 둔다.
  recruitmentDeadline: "2099-12-31T00:00:00Z",
  cancellation: null,
};

const seat = (recruitCount: number, occupiedCount = 0) => ({
  recruitCount,
  occupiedCount,
  remainingCount: recruitCount - occupiedCount,
});
const appliedAt = mockDateTime(-1, 10);

const mockHostMatches: Record<number, HostMatchManage> = {
  2: {
    match: {
      matchId: 2,
      status: "RECRUITING",
      matchTypes: ["MIXED_DOUBLES"],
      startsAt: mockDateTime(2, 14),
      endsAt: mockDateTime(2, 16),
      ...base,
    },
    recruitment: {
      capacity: 4,
      currentParticipantCount: 2,
      male: seat(1),
      female: seat(2, 1),
      underCapacityFollowUpRequired: false,
    },
    pendingApplications: [
      {
        applicationId: 301,
        appliedAt,
        applicant: createUser(11, "강민서", "MALE"),
      },
      {
        applicationId: 302,
        appliedAt,
        applicant: createUser(12, "이윤경", "FEMALE"),
      },
      {
        applicationId: 303,
        appliedAt,
        applicant: createUser(13, "한줄 두줄까지 가능", "FEMALE"),
      },
    ],
    participants: [
      { host: true, user: host },
      {
        host: false,
        applicationId: 300,
        status: "CONFIRMED",
        user: createUser(10, "신청자 A", "FEMALE"),
      },
      {
        host: false,
        applicationId: 304,
        status: "PAYMENT_REPORTED",
        user: createUser(14, "신청자 F", "FEMALE"),
      },
    ],
  },
  3: {
    match: {
      matchId: 3,
      status: "CONFIRMED",
      matchTypes: ["MIXED_DOUBLES"],
      startsAt: mockDateTime(2, 18),
      endsAt: mockDateTime(2, 20),
      ...base,
    },
    recruitment: {
      capacity: 4,
      currentParticipantCount: 4,
      male: seat(1, 1),
      female: seat(2, 2),
      underCapacityFollowUpRequired: false,
    },
    pendingApplications: [],
    participants: [
      { host: true, user: host },
      {
        host: false,
        applicationId: 311,
        status: "CONFIRMED",
        user: createUser(21, "신청자 A", "MALE"),
      },
      {
        host: false,
        applicationId: 312,
        status: "CONFIRMED",
        user: createUser(22, "신청자 B", "FEMALE"),
      },
      {
        host: false,
        applicationId: 313,
        status: "CONFIRMED",
        user: createUser(23, "신청자 C", "FEMALE"),
      },
    ],
  },
  // 인원 미달 화면 확인용: 수락만으로는 확정되지 않아 확정 참가자를 한 명 둔다.
  5: {
    match: {
      matchId: 5,
      status: "RECRUITING",
      matchTypes: ["MIXED_DOUBLES"],
      startsAt: mockDateTime(1, 10),
      endsAt: mockDateTime(1, 12),
      ...base,
    },
    recruitment: {
      capacity: 4,
      currentParticipantCount: 2,
      male: seat(1),
      female: seat(2, 1),
      underCapacityFollowUpRequired: true,
    },
    pendingApplications: [
      {
        applicationId: 501,
        appliedAt,
        applicant: createUser(31, "신청자 D", "MALE"),
      },
      {
        applicationId: 502,
        appliedAt,
        applicant: createUser(32, "신청자 E", "FEMALE"),
      },
    ],
    participants: [
      { host: true, user: host },
      {
        host: false,
        applicationId: 500,
        status: "CONFIRMED",
        user: createUser(30, "신청자 G", "FEMALE"),
      },
    ],
  },
  // 지난 매치에서 들어오는 취소된 매치
  16: {
    match: {
      matchId: 16,
      status: "CANCELED",
      matchTypes: ["MIXED_DOUBLES"],
      startsAt: mockDateTime(-5, 14),
      endsAt: mockDateTime(-5, 16),
      ...base,
      cancellation: {
        reason: "WEATHER",
        detail: null,
        canceledAt: mockDateTime(-6, 18),
      },
    },
    recruitment: {
      capacity: 4,
      currentParticipantCount: 1,
      male: seat(1),
      female: seat(2),
      underCapacityFollowUpRequired: false,
    },
    pendingApplications: [],
    participants: [{ host: true, user: host }],
  },
};

function findMatch(matchId: number) {
  const data = mockHostMatches[matchId];
  if (!data) {
    throw new ApiError("api", "매치를 찾을 수 없습니다.", {
      status: 404,
      code: "MATCH_NOT_FOUND",
    });
  }
  return data;
}

function takeApplication(data: HostMatchManage, applicationId: number) {
  const index = data.pendingApplications.findIndex(
    (application) => application.applicationId === applicationId,
  );
  if (index < 0) {
    throw new ApiError("api", "처리할 수 없는 신청입니다.", {
      status: 409,
      code: "APPLICATION_NOT_PENDING",
    });
  }
  return data.pendingApplications.splice(index, 1)[0];
}

// 신청자 관리에서 처리한 결과가 목록에도 보이도록 같은 저장소에서 만든다.
export function getMockHostMatches(): MatchListItem[] {
  return Object.values(mockHostMatches)
    .filter(
      ({ match }) =>
        match.status === "RECRUITING" || match.status === "CONFIRMED",
    )
    .map(({ match, recruitment }) => ({
      matchId: match.matchId,
      matchStatus: match.status,
      matchTypes: [...match.matchTypes],
      startsAt: match.startsAt,
      endsAt: match.endsAt,
      courtName: match.courtName,
      areaCode: "11650",
      areaName: "서초구",
      courtThumbnailUrl: null,
      participationFee: 20000,
      paymentAmount: 21000,
      minNtrp: 2,
      maxNtrp: null,
      currentParticipantCount: recruitment.currentParticipantCount,
      capacity: recruitment.capacity,
      sameGenderOnly: false,
      hostGender: null,
      ranked: match.matchId === 2,
    }))
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}

export function getMockHostMatch(matchId: number) {
  return structuredClone(findMatch(matchId));
}

// 수락은 입금 대기까지만이라 자리와 모집 인원은 바뀌지 않는다.
export function acceptMockApplication(matchId: number, applicationId: number) {
  const data = findMatch(matchId);
  const { applicant } = takeApplication(data, applicationId);
  data.participants.push({
    host: false,
    applicationId,
    status: "PAYMENT_PENDING",
    user: applicant,
  });
}

// 되돌릴 수 있게 거절한 신청을 보관한다.
const rejectedApplications = new Map<number, HostPendingApplication>();

export function rejectMockApplication(matchId: number, applicationId: number) {
  const application = takeApplication(findMatch(matchId), applicationId);
  rejectedApplications.set(applicationId, application);
}

export function cancelMockRejection(matchId: number, applicationId: number) {
  const data = findMatch(matchId);
  const application = rejectedApplications.get(applicationId);
  if (!application) {
    throw new ApiError("api", "거절한 신청이 아닙니다.", {
      status: 409,
      code: "APPLICATION_NOT_REJECTED",
    });
  }
  rejectedApplications.delete(applicationId);
  data.pendingApplications.push(application);
  data.pendingApplications.sort((a, b) => a.applicationId - b.applicationId);
}

// 확정하거나 취소하면 입금을 마치지 않은 참가자는 목록에서 빠진다.
function removeUnpaidParticipants(data: HostMatchManage) {
  data.participants = data.participants.filter(
    (participant) => participant.host || participant.status === "CONFIRMED",
  );
}

export function cancelMockHostMatch(
  matchId: number,
  request: HostMatchCancelRequest,
) {
  const data = findMatch(matchId);
  data.match.status = "CANCELED";
  data.match.cancellation = {
    ...request,
    canceledAt: new Date().toISOString(),
  };
  data.recruitment.underCapacityFollowUpRequired = false;
  data.pendingApplications = [];
  removeUnpaidParticipants(data);
}

export function extendMockRecruitment(matchId: number) {
  findMatch(matchId).recruitment.underCapacityFollowUpRequired = false;
}

export function confirmMockHostMatch(matchId: number) {
  const data = findMatch(matchId);
  data.match.status = "CONFIRMED";
  data.recruitment.underCapacityFollowUpRequired = false;
  data.pendingApplications = [];
  removeUnpaidParticipants(data);
}
