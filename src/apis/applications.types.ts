import type { HostMatchCancellation } from "@/apis/hostMatches.types";
import type {
  ApplicationStatus,
  MatchStatus,
  MatchType,
} from "@/apis/matches.types";
import type { OnboardingProfile } from "@/apis/onboarding.types";

export type ApplicationCancelReason =
  | "SCHEDULE_CONFLICT"
  | "HEALTH_ISSUE"
  | "CHANGE_OF_MIND"
  | "OTHER"
  | "MATCH_CANCELED";

export type ApplicationExpireReason =
  | "ACCEPT_DUE_PASSED"
  | "PAYMENT_DUE_PASSED"
  | "PAYMENT_NOT_RECEIVED"
  | "MATCH_STARTED"
  | "RECRUITMENT_FILLED"
  | "RECRUITMENT_FILLED_AFTER_REPORT"
  | "CONFIRMED_WITH_CURRENT_PLAYERS";

export type MyApplication = {
  applicationId: number;
  applicationStatus: ApplicationStatus;
  cancelReason: ApplicationCancelReason | null;
  appliedAt: string;
  closedAt: string | null;
  matchId: number;
  matchStatus: MatchStatus;
  matchTypes: MatchType[];
  startsAt: string;
  endsAt: string;
  courtName: string;
  courtAddress: string;
  courtNumber: string | null;
  areaName: string | null;
  courtThumbnailUrl: string | null;
  participationFee: number;
  // 게스트가 입금하는 금액 (참가비 + 수수료)
  paymentAmount: number;
  minNtrp: number | null;
  maxNtrp: number | null;
  currentParticipantCount: number;
  capacity: number;
  paymentDueAt: string | null;
  ranked: boolean;
};

export type ApplicationPayment = {
  amount: number;
  paymentDueAt: string;
  payerName?: string;
  payerPhone?: string;
  depositorName?: string;
  // 서버에 입금 계좌가 설정되지 않으면 빠진다.
  bankName?: string;
  accountNumber?: string;
  accountHolder?: string;
  paymentReportedAt?: string;
  // 입금 대기일 때만 있다. false면 자리가 모두 찬 상태다.
  seatAvailable?: boolean;
};

// 자리를 못 잡아도 성공으로 응답하므로 status로 구분한다.
export type PaymentReportResult = {
  status: ApplicationStatus;
};

export type ApplicationParticipant = {
  userId: number;
  nickname: string;
  profileImageUrl: string | null;
  gender: OnboardingProfile["gender"];
  ntrp: number | null;
  host: boolean;
};

export type PaymentInfoRequest = {
  name: string;
  // 하이픈 없이 숫자만 보낸다.
  phone: string;
  privacyAgreed: boolean;
  refundPolicyAgreed: boolean;
};

// 값이 없는 최상위 필드는 null이 아니라 응답에서 빠진다.
export type ApplicationDetail = {
  applicationId: number;
  status: ApplicationStatus;
  appliedAt: string;
  refundPolicyAgreedAt?: string;
  // 경기 제안을 수락해 생긴 신청에만 있다. 이때 acceptedAt은 제안을 수락한 시각이다.
  proposedAt?: string;
  acceptedAt?: string;
  paymentConfirmedAt?: string;
  match: {
    matchId: number;
    status: MatchStatus;
    matchTypes: MatchType[];
    startsAt: string;
    endsAt: string;
    participationFee: number;
    // 게스트가 낼 금액. 참가비에 수수료가 더해져 있다.
    paymentAmount: number;
    recruitmentDeadline: string;
    maleRecruitCount: number;
    femaleRecruitCount: number;
    court: {
      courtId: number;
      name: string;
      address: string;
      latitude: number;
      longitude: number;
      courtNumber: string | null;
    };
    // 호스트가 취소한 매치에만 값이 있다.
    cancellation: HostMatchCancellation | null;
  };
  host: {
    userId: number;
    nickname: string;
    profileImageUrl: string | null;
    ntrp: number | null;
  };
  payment?: ApplicationPayment;
  participants?: ApplicationParticipant[];
  cancellation?: {
    reason?: ApplicationCancelReason;
    canceledAt: string;
  };
  // 만료된 신청에만 있다.
  expiration?: {
    reason: ApplicationExpireReason;
    expiredAt: string;
    paymentReportedAt?: string;
  };
};
