import type { OnboardingProfile } from "@/apis/onboarding.types";

export type MatchType = "SINGLES" | "RALLY" | "DOUBLES" | "MIXED_DOUBLES";

export type MatchStatus =
  "PENDING_APPROVAL" | "RECRUITING" | "CONFIRMED" | "COMPLETED" | "CANCELED";

export type ApplicationBlockReason =
  | "MATCH_RECRUITMENT_CLOSED"
  | "HOST_NOT_ALLOWED"
  | "GENDER_NOT_RECRUITED"
  | "RECRUITMENT_FULL"
  | "APPLICATION_DUPLICATED"
  | "APPLICATION_REJECTED";

export type ApplicationStatus =
  | "PENDING"
  | "PAYMENT_PENDING"
  | "PAYMENT_REPORTED"
  | "CONFIRMED"
  | "REJECTED"
  | "CANCELED"
  | "EXPIRED";

export type MyApplicationStatus =
  "PENDING" | "PAYMENT_PENDING" | "PAYMENT_REPORTED" | "CONFIRMED";

export type MatchCourt = {
  courtId: number;
  name: string;
  address: string;
  courtNumber: string;
  latitude: number;
  longitude: number;
  thumbnailUrl: string | null;
  kakaoPlaceId: string | null;
};

export type MatchHost = {
  userId: number;
  nickname: string;
  experienceYears: number | null;
  profileImageUrl: string | null;
};

export type MatchDetail = {
  matchId: number;
  matchStatus: MatchStatus;
  matchTypes: MatchType[];
  startsAt: string;
  endsAt: string;
  participationFee: number; // 호스트가 정한 참가비
  paymentAmount: number; // 게스트가 낼 금액(참가비 + 수수료)
  minNtrp: number | null;
  maxNtrp: number | null;
  currentParticipantCount: number;
  capacity: number;
  recruitmentDeadline: string;
  recruitmentOpen: boolean;
  canApply: boolean;
  applicationBlockReason: ApplicationBlockReason | null;
  myApplicationStatus: MyApplicationStatus | null;
  ranked: boolean;
  maleRecruitCount: number;
  femaleRecruitCount: number;
  preferredAgeGroups: OnboardingProfile["ageGroup"][];
  sameGenderOnly: boolean;
  hostGender: OnboardingProfile["gender"] | null;
  court: MatchCourt;
  host: MatchHost;
};

export type MatchListParams = {
  sort?: "RECOMMENDED" | "EARLIEST";
  dates?: string[];
  startTimeFrom?: string;
  startTimeTo?: string;
  matchTypes?: MatchType[];
  areaCodes?: string[];
  minNtrp?: number;
  maxNtrp?: number;
  sameGenderOnly?: boolean;
  applicableOnly?: boolean;
  rankedOnly?: boolean;
  page?: number;
  size?: number;
};

export type MatchListItem = {
  matchId: number;
  matchStatus: MatchStatus;
  matchTypes: MatchType[];
  startsAt: string;
  endsAt: string;
  courtName: string;
  areaCode: string | null;
  areaName: string | null;
  courtThumbnailUrl: string | null;
  participationFee: number; // 호스트가 정한 참가비
  paymentAmount: number; // 게스트가 낼 금액(참가비 + 수수료)
  minNtrp: number | null;
  maxNtrp: number | null;
  currentParticipantCount: number;
  capacity: number;
  sameGenderOnly: boolean;
  hostGender: OnboardingProfile["gender"] | null;
  ranked: boolean;
};

export type MatchListPage = {
  items: MatchListItem[];
  page: number;
  size: number;
  hasNext: boolean;
  totalElements: number;
};

export type FinishedMatch = {
  resultConfirmAt: string; // 결과 확정 시각(경기 종료 72시간 뒤)
  match: MatchListItem;
};

export type PastMatchFilter = "ALL" | "COMPLETED" | "CANCELED" | "HOSTED";

export type PastMatch = {
  result: "COMPLETED" | "CANCELED";
  hosted: boolean;
  applicationId: number | null; // 내가 연 매치는 null
  match: MatchListItem;
};

export type PastMatchPage = {
  items: PastMatch[];
  page: number;
  hasNext: boolean;
  totalElements: number;
};

export type MatchApplication = {
  applicationId: number;
  matchId: number;
  status: ApplicationStatus;
  appliedAt: string;
};

export type MatchCreateRequest = {
  reservation: {
    courtId: number;
    courtNumber: string;
    date: string; // 서울 기준 YYYY-MM-DD
    startTime: string; // HH:mm
    endTime: string; // HH:mm, 다음 날 자정은 24:00
    evidenceUploadId?: string | null;
  };
  recruitment: {
    matchTypes: MatchType[];
    sameGenderOnly: boolean;
    maleRecruitCount: number;
    femaleRecruitCount: number;
    minNtrp?: number | null;
    maxNtrp?: number | null;
    preferredAgeGroups?: OnboardingProfile["ageGroup"][];
    participationFee: number;
  };
};

export type EvidenceReviewStatus =
  "NOT_SUBMITTED" | "PENDING" | "APPROVED" | "REJECTED";

export type MatchCreateResponse = {
  matchId: number;
  matchStatus: MatchStatus;
  courtId: number;
  courtSlotId: number;
  startsAt: string;
  endsAt: string;
  recruitmentDeadline: string;
  evidenceReviewStatus: EvidenceReviewStatus;
  evidenceVerified: boolean;
  createdAt: string;
};
