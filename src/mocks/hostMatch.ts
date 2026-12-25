import type {
  HostMatchManage,
  HostMatchUser,
} from "@/features/match-schedule/hostMatch";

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
const court = { courtName: "망원유수지 테니스장", courtNumber: "3" };

// 매치 ID와 일시는 매치 현황 목 데이터(matchSchedule.ts)의 호스트 매치와 맞춥니다.
export const mockHostMatches: Record<number, HostMatchManage> = {
  2: {
    match: {
      matchId: 2,
      status: "RECRUITING",
      matchTypes: ["MIXED_DOUBLES"],
      startsAt: "2026-11-25T14:00:00+09:00",
      endsAt: "2026-11-25T16:00:00+09:00",
      ...court,
    },
    recruitment: {
      capacity: 4,
      male: { recruitCount: 1 },
      female: { recruitCount: 2 },
    },
    pendingApplications: [
      { applicationId: 301, applicant: createUser(11, "강민서", "MALE") },
      { applicationId: 302, applicant: createUser(12, "이윤경", "FEMALE") },
      {
        applicationId: 303,
        applicant: createUser(13, "한줄 두줄까지 가능", "FEMALE"),
      },
    ],
    participants: [
      { host: true, user: host },
      {
        host: false,
        applicationId: 300,
        user: createUser(10, "신청자 A", "FEMALE"),
      },
    ],
  },
  3: {
    match: {
      matchId: 3,
      status: "CONFIRMED",
      matchTypes: ["MIXED_DOUBLES"],
      startsAt: "2026-11-25T18:00:00+09:00",
      endsAt: "2026-11-25T20:00:00+09:00",
      ...court,
    },
    recruitment: {
      capacity: 4,
      male: { recruitCount: 1 },
      female: { recruitCount: 2 },
    },
    pendingApplications: [],
    participants: [
      { host: true, user: host },
      {
        host: false,
        applicationId: 311,
        user: createUser(21, "신청자 A", "MALE"),
      },
      {
        host: false,
        applicationId: 312,
        user: createUser(22, "신청자 B", "FEMALE"),
      },
      {
        host: false,
        applicationId: 313,
        user: createUser(23, "신청자 C", "FEMALE"),
      },
    ],
  },
};
