import type {
  ApplicationCancelReason,
  MyApplication,
} from "@/apis/applications.types";
import type {
  ApplicationStatus,
  MatchListItem,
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
  // 게스트에게는 수수료를 더한 금액, 호스트에게는 참가비
  price: number;
  matchStatus: ScheduleMatchStatus;
  currentParticipantCount: number;
  capacity: number;
  minNtrp: number | null;
  maxNtrp: number | null;
  // 값이 있는 배지만 표시한다.
  ranked?: boolean;
  areaName?: string | null;
  daysUntil?: number;
  courtThumbnailUrl?: string | null;
};

export type ScheduleMatch = ScheduleCardInfo & {
  matchId: number;
  isHost: boolean;
  // 참가 확정된 신청에만 있다.
  applicationId?: number;
};

export type PendingApplicationStatus = Extract<
  ApplicationStatus,
  "PAYMENT_PENDING" | "PAYMENT_REPORTED" | "PENDING"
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
  cancelReason: ApplicationCancelReason | null;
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
  PAYMENT_REPORTED: "입금 확인중",
  PENDING: "수락 대기",
};

export const ENDED_STATUS_LABELS: Record<EndedApplicationStatus, string> = {
  REJECTED: "거절",
  EXPIRED: "만료",
  CANCELED: "취소",
};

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

// 요약 카드와 전체보기의 상태 순서
const PENDING_STATUS_ORDER: PendingApplicationStatus[] = [
  "PAYMENT_PENDING",
  "PAYMENT_REPORTED",
  "PENDING",
];

export function getPendingSummaryRows(
  applications: readonly PendingApplication[],
) {
  const rank = ({ applicationStatus }: PendingApplication) =>
    PENDING_STATUS_ORDER.indexOf(applicationStatus);

  return [...applications]
    .sort((a, b) => rank(a) - rank(b))
    .slice(0, SUMMARY_MAX_ROWS);
}

const isScheduleMatchStatus = (
  status: MatchStatus,
): status is ScheduleMatchStatus =>
  status === "RECRUITING" || status === "CONFIRMED";

function toCardInfo(
  item: MatchListItem | MyApplication,
  matchStatus: ScheduleMatchStatus,
) {
  return {
    matchStatus,
    ranked: item.ranked,
    startsAt: item.startsAt,
    courtName: item.courtName,
    matchTypes: item.matchTypes,
    price: "applicationId" in item ? item.paymentAmount : item.participationFee,
    currentParticipantCount: item.currentParticipantCount,
    capacity: item.capacity,
    minNtrp: item.minNtrp,
    maxNtrp: item.maxNtrp,
    courtThumbnailUrl: item.courtThumbnailUrl,
  };
}

// 내가 연 매치와 참가 확정된 신청을 시작 시각순으로 합친다.
export function toScheduleMatches(
  hostMatches: readonly MatchListItem[],
  applications: readonly MyApplication[],
): ScheduleMatch[] {
  const toMatch = (
    item: MatchListItem | MyApplication,
    isHost: boolean,
  ): ScheduleMatch[] =>
    isScheduleMatchStatus(item.matchStatus)
      ? [
          {
            ...toCardInfo(item, item.matchStatus),
            matchId: item.matchId,
            isHost,
            applicationId:
              "applicationId" in item ? item.applicationId : undefined,
          },
        ]
      : [];

  return [
    ...hostMatches.flatMap((match) => toMatch(match, true)),
    ...applications
      .filter(({ applicationStatus }) => applicationStatus === "CONFIRMED")
      .flatMap((application) => toMatch(application, false)),
  ].sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
}

// 참가 확정 전의 신청
export function toPendingApplications(
  applications: readonly MyApplication[],
): PendingApplication[] {
  return applications.flatMap((application) => {
    const applicationStatus = PENDING_STATUS_ORDER.find(
      (status) => status === application.applicationStatus,
    );
    if (!applicationStatus || !isScheduleMatchStatus(application.matchStatus)) {
      return [];
    }
    return [
      {
        ...toCardInfo(application, application.matchStatus),
        areaName: application.areaName,
        applicationId: application.applicationId,
        applicationStatus,
      },
    ];
  });
}

// 끝난 신청(거절, 만료, 취소). 서버가 주는 최신순을 그대로 쓴다.
export function toEndedApplications(
  applications: readonly MyApplication[],
): EndedApplication[] {
  return applications.flatMap((application) => {
    const {
      applicationId,
      applicationStatus,
      cancelReason,
      startsAt,
      courtName,
    } = application;
    return applicationStatus === "REJECTED" ||
      applicationStatus === "EXPIRED" ||
      applicationStatus === "CANCELED"
      ? [
          {
            applicationId,
            applicationStatus,
            cancelReason,
            startsAt,
            courtName,
          },
        ]
      : [];
  });
}

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];
const KST_OFFSET_MS = 9 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

// 날짜는 모두 한국 시간의 YYYY-MM-DD로 비교한다.
export function toDateKey(iso: string) {
  return new Date(Date.parse(iso) + KST_OFFSET_MS).toISOString().slice(0, 10);
}

export function getDaysBetween(from: string, to: string) {
  return (Date.parse(to) - Date.parse(from)) / DAY_MS;
}

export function parseDateKey(key: string) {
  const date = new Date(`${key}T00:00:00Z`);
  return {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
    weekday: WEEKDAYS[date.getUTCDay()],
  };
}

// 시작일부터 종료일까지의 날짜 키 (양 끝 포함)
export function getDateKeys(from: string, to: string) {
  return Array.from({ length: getDaysBetween(from, to) + 1 }, (_, index) =>
    new Date(Date.parse(from) + index * DAY_MS).toISOString().slice(0, 10),
  );
}

// 요약 카드 표기 「11.20 (수) 19:00」(카드의 「19시」 표기와 다름)
export function formatSummaryStart(iso: string) {
  const date = new Date(Date.parse(iso) + KST_OFFSET_MS);
  const time = [date.getUTCHours(), date.getUTCMinutes()]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");

  return `${date.getUTCMonth() + 1}.${date.getUTCDate()} (${WEEKDAYS[date.getUTCDay()]}) ${time}`;
}
