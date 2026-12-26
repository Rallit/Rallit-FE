import type { MatchType } from "@/apis/matches.types";
import type { OnboardingProfile } from "@/apis/onboarding.types";
import type { ScheduleMatchStatus } from "@/features/match-schedule/schedule";

type Gender = OnboardingProfile["gender"];

// GET /api/v1/host/matches/{matchId}/applications 응답 중 화면에서 쓰는 필드
export type HostMatchUser = {
  userId: number;
  nickname: string;
  profileImageUrl: string | null;
  gender: Gender;
  ntrp: number;
  experienceYears: number | null;
};

export type HostPendingApplication = {
  applicationId: number;
  applicant: HostMatchUser;
};

export type HostParticipant = {
  host: boolean;
  applicationId?: number;
  user: HostMatchUser;
};

export type HostMatchManage = {
  match: {
    matchId: number;
    status: ScheduleMatchStatus;
    matchTypes: MatchType[];
    startsAt: string;
    endsAt: string;
    courtName: string;
    courtNumber: string | null;
  };
  recruitment: {
    capacity: number;
    male: { recruitCount: number };
    female: { recruitCount: number };
    underCapacityFollowUpRequired: boolean;
  };
  pendingApplications: HostPendingApplication[];
  participants: HostParticipant[];
};

export type MatchCancelReason =
  | "WEATHER"
  | "COURT_RESERVATION_CHANGED"
  | "NOT_ENOUGH_PLAYERS"
  | "PERSONAL_SCHEDULE_OR_INJURY"
  | "OTHER";

export type HostMatchCancellation = {
  reason: MatchCancelReason;
  detail: string | null;
  canceledAt: string;
};

export const CANCEL_REASON_LABELS: Record<MatchCancelReason, string> = {
  WEATHER: "날씨 문제",
  COURT_RESERVATION_CHANGED: "코트 예약 취소 또는 변경",
  NOT_ENOUGH_PLAYERS: "인원 부족",
  PERSONAL_SCHEDULE_OR_INJURY: "개인 일정 또는 부상",
  OTHER: "기타(직접 입력)",
};

export const CANCEL_DETAIL_MAX_LENGTH = 100;

export type HostMatchManageState = {
  matchId: number;
};

export const GENDER_LABELS: Record<Gender, string> = {
  MALE: "남성",
  FEMALE: "여성",
};

// 임시: BE는 수락 즉시 확정이라 「입금 대기」 상태가 아직 없습니다.
// 12/23 회의록의 참가 확정 흐름이 구현되면 응답 값으로 바꿉니다.
export const ACCEPTED_PARTICIPANT_LABEL = "입금 대기 중";
export const CONFIRMED_PARTICIPANT_LABEL = "참가자";

// 수락한 신청은 참가자 뒤에 수락한 순서로 붙이고, 거절한 신청은 목록에서 뺍니다.
export function applyDecisions(
  data: HostMatchManage,
  acceptedIds: readonly number[],
  rejectedIds: readonly number[],
) {
  const accepted = acceptedIds.flatMap((id) => {
    const application = data.pendingApplications.find(
      ({ applicationId }) => applicationId === id,
    );
    return application
      ? [{ host: false, applicationId: id, user: application.applicant }]
      : [];
  });

  return {
    pendingApplications: data.pendingApplications.filter(
      ({ applicationId }) =>
        !acceptedIds.includes(applicationId) &&
        !rejectedIds.includes(applicationId),
    ),
    participants: [...data.participants, ...accepted],
  };
}

// 남녀 자리는 따로 셉니다. 호스트는 모집 인원에 포함되지 않습니다.
export function hasOpenSeat(
  recruitment: HostMatchManage["recruitment"],
  participants: readonly HostParticipant[],
  gender: Gender,
) {
  const occupied = participants.filter(
    ({ host, user }) => !host && user.gender === gender,
  ).length;
  const seats = gender === "MALE" ? recruitment.male : recruitment.female;

  return occupied < seats.recruitCount;
}
