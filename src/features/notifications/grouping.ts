import type { NotificationItem } from "@/apis/notifications.types";
import type {
  NotificationGroup,
  NotificationRow,
  NotificationSection,
} from "./types";

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;
const KST_OFFSET_MS = 9 * HOUR_MS;
// 알림 노출 기간(기획 확정 12/20): 30일이 지난 알림은 표시하지 않습니다.
const EXPOSURE_DAYS = 30;

const SECTION_ORDER: readonly NotificationSection[] = [
  "today",
  "thisWeek",
  "earlier",
];

const SECTION_LABELS: Record<NotificationSection, string> = {
  today: "오늘",
  thisWeek: "최근 7일",
  earlier: "이전",
};

// KST 자정을 기준으로 날짜 번호를 만들어 일수 차이를 셉니다.
function toKstDayNumber(ms: number) {
  return Math.floor((ms + KST_OFFSET_MS) / DAY_MS);
}

function getDaysAgo(createdMs: number, nowMs: number) {
  return Math.max(0, toKstDayNumber(nowMs) - toKstDayNumber(createdMs));
}

function getSection(daysAgo: number): NotificationSection {
  if (daysAgo === 0) return "today";
  if (daysAgo <= 6) return "thisWeek";
  return "earlier";
}

function formatTimeLabel(createdMs: number, nowMs: number, daysAgo: number) {
  if (daysAgo === 0) {
    const elapsed = Math.max(0, nowMs - createdMs);
    if (elapsed < MINUTE_MS) return "방금";
    if (elapsed < HOUR_MS) return `${Math.floor(elapsed / MINUTE_MS)}분`;
    return `${Math.floor(elapsed / HOUR_MS)}시간`;
  }
  if (daysAgo < 14) return `${daysAgo}일 전`;
  if (daysAgo < 21) return "2주 전";
  if (daysAgo < 28) return "3주 전";
  return "4주 전";
}

export function groupNotifications(
  items: readonly NotificationItem[],
  now: Date,
): NotificationGroup[] {
  const nowMs = now.getTime();

  const entries = items
    .map((item) => {
      const createdMs = Date.parse(item.createdAt);
      const daysAgo = getDaysAgo(createdMs, nowMs);
      const row: NotificationRow = {
        ...item,
        timeLabel: formatTimeLabel(createdMs, nowMs, daysAgo),
      };
      return { createdMs, daysAgo, section: getSection(daysAgo), row };
    })
    .filter((entry) => entry.daysAgo <= EXPOSURE_DAYS)
    .sort((a, b) => b.createdMs - a.createdMs);

  return SECTION_ORDER.map((section) => ({
    section,
    label: SECTION_LABELS[section],
    items: entries
      .filter((entry) => entry.section === section)
      .map((entry) => entry.row),
  })).filter((group) => group.items.length > 0);
}
