import type {
  ApplicationStatus,
  MatchStatus,
  MatchType,
} from "@/apis/matches.types";

// 참여 대기 전체보기(MCH-01-02) 경로. MainTabsLayout 밖 최상위 보호 경로입니다.
export const SCHEDULE_PENDING_PATH = "/schedule/pending";

export type ScheduleMatchStatus = Extract<
  MatchStatus,
  "RECRUITING" | "CONFIRMED"
>;

export type ScheduleCardInfo = {
  startsAt: string;
  courtName: string;
  matchTypes: MatchType[];
  participationFee: number;
  matchStatus: ScheduleMatchStatus;
  currentParticipantCount: number;
  capacity: number;
  // 임시: 신청·매치 목록 API에 NTRP·지역·D-n이 없어 목에서만 값을 넣습니다.
  minNtrp: number | null;
  maxNtrp: number | null;
  areaName?: string;
  daysUntil?: number;
};

export type ScheduleMatch = ScheduleCardInfo & {
  matchId: number;
  isHost: boolean;
};

export type PendingApplicationStatus = Extract<
  ApplicationStatus,
  "PAYMENT_PENDING" | "PENDING"
>;

export type EndedApplicationStatus = Extract<
  ApplicationStatus,
  "REJECTED" | "EXPIRED" | "CANCELED"
>;

export type PendingApplication = ScheduleCardInfo & {
  applicationId: number;
  applicationStatus: PendingApplicationStatus;
};

export type EndedApplication = {
  applicationId: number;
  applicationStatus: EndedApplicationStatus;
  startsAt: string;
  courtName: string;
};

export type ScheduleStatusFilter = "ALL" | ScheduleMatchStatus;

export const SCHEDULE_STATUS_FILTERS: {
  value: ScheduleStatusFilter;
  label: string;
}[] = [
  { value: "ALL", label: "전체" },
  { value: "CONFIRMED", label: "매치 확정" },
  { value: "RECRUITING", label: "모집중" },
];

export const PENDING_STATUS_LABELS: Record<PendingApplicationStatus, string> = {
  PAYMENT_PENDING: "결제 대기",
  PENDING: "수락 대기",
};

export const ENDED_STATUS_LABELS: Record<EndedApplicationStatus, string> = {
  REJECTED: "거절",
  EXPIRED: "만료",
  CANCELED: "취소",
};

// 임시: BE는 수락 즉시 확정이라 결제 대기는 실제로 생기지 않습니다.
// 결제(PG) 방향이 정해지면 이 값을 함께 바꿉니다.
export const SHOW_PAYMENT_PENDING = true;
export const ENDED_NOTICE = "끝난 신청은 7일 뒤 목록에서 사라져요";
export const SUMMARY_MAX_ROWS = 2;

export function matchesScheduleFilter(
  match: ScheduleMatch,
  status: ScheduleStatusFilter,
  hostOnly: boolean,
) {
  return (
    (status === "ALL" || match.matchStatus === status) &&
    (!hostOnly || match.isHost)
  );
}

export function selectPendingApplications(
  applications: readonly PendingApplication[],
) {
  return SHOW_PAYMENT_PENDING
    ? applications
    : applications.filter(
        ({ applicationStatus }) => applicationStatus !== "PAYMENT_PENDING",
      );
}

// 요약 카드: 결제 대기를 먼저, 최대 SUMMARY_MAX_ROWS개
export function getPendingSummaryRows(
  applications: readonly PendingApplication[],
) {
  const isPayment = ({ applicationStatus }: PendingApplication) =>
    applicationStatus === "PAYMENT_PENDING";

  return [...applications]
    .sort((a, b) => Number(isPayment(b)) - Number(isPayment(a)))
    .slice(0, SUMMARY_MAX_ROWS);
}

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];
const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

// 요약 카드 표기 「11.20 (수) 19:00」(카드의 「19시」 표기와 다름)
export function formatSummaryStart(iso: string) {
  const date = new Date(Date.parse(iso) + KST_OFFSET_MS);
  const time = [date.getUTCHours(), date.getUTCMinutes()]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");

  return `${date.getUTCMonth() + 1}.${date.getUTCDate()} (${WEEKDAYS[date.getUTCDay()]}) ${time}`;
}
