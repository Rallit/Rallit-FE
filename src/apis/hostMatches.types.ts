import type {
  ApplicationStatus,
  MatchStatus,
  MatchType,
} from "@/apis/matches.types";
import type { OnboardingProfile } from "@/apis/onboarding.types";

export type HostMatchUser = {
  userId: number;
  nickname: string;
  profileImageUrl: string | null;
  gender: OnboardingProfile["gender"];
  ntrp: number;
  experienceYears: number | null;
};

export type HostPendingApplication = {
  applicationId: number;
  appliedAt: string;
  applicant: HostMatchUser;
};

// 호스트 본인은 applicationId와 status가 없다.
export type HostParticipant = {
  host: boolean;
  applicationId?: number;
  status?: ApplicationStatus;
  user: HostMatchUser;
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

export type HostMatchCancelRequest = {
  reason: MatchCancelReason;
  detail: string | null;
};

type SeatInfo = {
  recruitCount: number;
  occupiedCount: number;
  remainingCount: number;
};

export type HostMatchManage = {
  match: {
    matchId: number;
    status: MatchStatus;
    matchTypes: MatchType[];
    startsAt: string;
    endsAt: string;
    recruitmentDeadline: string;
    courtName: string;
    courtNumber: string | null;
    cancellation: HostMatchCancellation | null;
  };
  recruitment: {
    capacity: number;
    currentParticipantCount: number;
    male: SeatInfo;
    female: SeatInfo;
    underCapacityFollowUpRequired: boolean;
  };
  pendingApplications: HostPendingApplication[];
  participants: HostParticipant[];
};
