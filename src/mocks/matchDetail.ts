import type { MatchDetail } from "@/apis/matches.types";

export function createMockMatchDetail(matchId: number): MatchDetail {
  const resultFixture =
    (matchId >= 101 && matchId <= 108) || (matchId >= 201 && matchId <= 207);
  // 화면 확인용: 1번은 랭킹 매치, 2번은 모집 성별 불일치, 3번은 거절된 매치입니다.
  // 신청 목록 목 데이터(applications.ts)와 같이 4번은 참가 확정, 6번은 입금 대기입니다.
  const myApplicationStatus =
    matchId === 4 ? "CONFIRMED" : matchId === 6 ? "PAYMENT_PENDING" : null;
  const applicationBlockReason =
    matchId === 2
      ? "GENDER_NOT_RECRUITED"
      : matchId === 3
        ? "APPLICATION_REJECTED"
        : myApplicationStatus !== null
          ? "APPLICATION_DUPLICATED"
          : null;
  // 홈 목록 목 데이터(matches.ts)와 같이 2번은 남자, 3·5번은 여자 동성 모집입니다.
  const hostGender =
    matchId === 2 ? "MALE" : matchId === 3 || matchId === 5 ? "FEMALE" : null;

  return {
    matchId,
    matchStatus: "RECRUITING",
    matchTypes: ["DOUBLES"],
    startsAt: "2026-12-23T14:00:00+09:00",
    endsAt: "2026-12-23T16:00:00+09:00",
    participationFee: 20000,
    paymentAmount: 21000,
    minNtrp: 3.0,
    maxNtrp: null,
    currentParticipantCount: 2,
    capacity: 4,
    recruitmentDeadline: "2026-12-22T14:00:00+09:00",
    recruitmentOpen: true,
    canApply: applicationBlockReason === null,
    applicationBlockReason,
    myApplicationStatus,
    ranked: matchId === 1,
    maleRecruitCount: 2,
    femaleRecruitCount: 0,
    preferredAgeGroups: [],
    sameGenderOnly: hostGender !== null,
    hostGender,
    court: {
      courtId: 1,
      name: resultFixture
        ? `테스트 코트 ${matchId}`
        : "반포종합운동장 테니스장",
      address: "서울시 동대문구 어쩌구 주소",
      courtNumber: "1",
      latitude: 37.5,
      longitude: 127.0,
      thumbnailUrl: null,
      kakaoPlaceId: null,
    },
    host: {
      userId: 7,
      nickname: "은구",
      experienceYears: 3,
      profileImageUrl: null,
    },
  };
}
