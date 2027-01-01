import type {
  NotificationItem,
  NotificationPage,
  NotificationQuery,
} from "@/apis/notifications.types";

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;
const PAGE_SIZE = 5;

type MockNotification = Omit<
  NotificationItem,
  "profileImageUrl" | "matchId" | "applicationId" | "proposalId"
> & { matchId?: number; applicationId?: number; proposalId?: number };

// 현재 시각 기준 오프셋으로 만들어, 언제 열어도 모든 구간이 표시되게 합니다.
function createMockNotifications(now: Date): MockNotification[] {
  const ago = (ms: number) => new Date(now.getTime() - ms).toISOString();

  return [
    {
      notificationId: 12,
      type: "PROPOSAL_RECEIVED",
      category: "PARTICIPATING",
      proposalId: 401,
      title: "새로운 제안이 도착했어요",
      body: "12.25(금) 14시 · 망원유수지 테니스장",
      createdAt: ago(10 * 1000),
      read: false,
    },
    {
      notificationId: 14,
      type: "PROPOSAL_RECEIVED",
      category: "PARTICIPATING",
      proposalId: 405,
      title: "새로운 제안이 도착했어요",
      body: "12.27(일) 14시 · 망원유수지 테니스장",
      createdAt: ago(12 * 1000),
      read: false,
    },
    {
      notificationId: 13,
      type: "PROPOSAL_REJECTED",
      category: "HOSTING",
      proposalId: 802,
      title: "백핸드연습님이 제안을 거절했어요",
      body: "12.26(토) 14시 · 망원유수지 테니스장",
      createdAt: ago(15 * 1000),
      read: false,
    },
    {
      notificationId: 15,
      type: "PAYMENT_DUE_SOON",
      category: "PARTICIPATING",
      applicationId: 106,
      title: "입금 기한이 곧 끝나요",
      body: "12.23(수) 14시 · 반포종합운동장 테니스장",
      createdAt: ago(16 * 1000),
      read: false,
    },
    {
      notificationId: 16,
      type: "PROPOSAL_ACCEPTED",
      category: "HOSTING",
      proposalId: 803,
      title: "추천 플레이어 1님이 제안을 수락했어요",
      body: "12.28(월) 14시 · 망원유수지 테니스장",
      createdAt: ago(18 * 1000),
      read: false,
    },
    {
      notificationId: 1,
      type: "APPLICATION_ACCEPTED",
      category: "PARTICIPATING",
      applicationId: 101,
      title: "호스트가 신청을 수락했어요",
      body: "12.23(수) 14시 · 반포종합운동장 테니스장",
      createdAt: ago(20 * 1000),
      read: false,
    },
    {
      notificationId: 2,
      type: "MATCH_RECOMMENDED",
      category: "RECOMMENDED",
      title: "새 매치 추천이 있어요",
      body: "12.24(목) 10시 · 장충 테니스장 · NTRP 3.0 이상",
      createdAt: ago(10 * MINUTE_MS),
      read: false,
    },
    {
      notificationId: 3,
      type: "MATCH_REMINDER",
      category: "PARTICIPATING",
      applicationId: 100,
      title: "내일 10시",
      body: "장충 테니스장",
      createdAt: ago(3 * HOUR_MS),
      read: true,
    },
    {
      notificationId: 4,
      type: "APPLICATION_RECEIVED",
      category: "HOSTING",
      matchId: 2,
      title: "00님이 매치를 신청했어요",
      body: "12.23(수) 14시 · 반포종합운동장 테니스장",
      createdAt: ago(1 * DAY_MS),
      read: false,
    },
    {
      notificationId: 5,
      type: "MATCH_CONFIRMED",
      category: "PARTICIPATING",
      applicationId: 105,
      title: "매치가 확정됐어요",
      body: "12.22(화) 19시 · 반포종합운동장 테니스장",
      createdAt: ago(2 * DAY_MS),
      read: true,
    },
    {
      notificationId: 6,
      type: "MATCH_UNDER_CAPACITY",
      category: "HOSTING",
      matchId: 5,
      title: "인원이 안 찼어요",
      body: "12.21(월) 10시 · 장충 테니스장",
      createdAt: ago(6 * DAY_MS),
      read: true,
    },
    {
      notificationId: 7,
      type: "MATCH_CONFIRMED",
      category: "PARTICIPATING",
      applicationId: 105,
      title: "매치가 확정됐어요",
      body: "12.20(일) 15시 · 반포종합운동장 테니스장",
      createdAt: ago(7 * DAY_MS),
      read: true,
    },
    {
      notificationId: 8,
      type: "PARTICIPATION_CANCELED",
      category: "HOSTING",
      matchId: 2,
      title: "00님이 참가를 취소했어요",
      body: "12.18(금) 14시 · 장충 테니스장",
      createdAt: ago(13 * DAY_MS),
      read: false,
    },
    {
      notificationId: 9,
      type: "MATCH_RECOMMENDED",
      category: "RECOMMENDED",
      title: "새 매치 추천이 있어요",
      body: "12.15(화) 10시 · 반포종합운동장 테니스장",
      createdAt: ago(14 * DAY_MS),
      read: true,
    },
    {
      notificationId: 10,
      type: "MATCH_CANCELED",
      category: "PARTICIPATING",
      applicationId: 204,
      title: "매치가 취소됐어요",
      body: "12.10(목) 14시 · 장충 테니스장",
      createdAt: ago(21 * DAY_MS),
      read: true,
    },
    {
      notificationId: 11,
      type: "MATCH_REMINDER",
      category: "HOSTING",
      matchId: 3,
      title: "내일 19시",
      body: "12.01(화) 19시 · 반포종합운동장 테니스장",
      createdAt: ago(28 * DAY_MS),
      read: true,
    },
  ];
}

let notifications: NotificationItem[] | undefined;

function getMockNotifications() {
  notifications ??= createMockNotifications(new Date()).map((item) => ({
    matchId: 1,
    applicationId: null,
    proposalId: null,
    ...item,
    profileImageUrl: null,
  }));
  return notifications;
}

export function createMockNotificationPage(
  { category, unreadOnly }: NotificationQuery,
  page: number,
): NotificationPage {
  const matched = getMockNotifications().filter(
    (item) =>
      (!category || item.category === category) && (!unreadOnly || !item.read),
  );
  const start = page * PAGE_SIZE;

  return {
    items: matched.slice(start, start + PAGE_SIZE),
    page,
    size: PAGE_SIZE,
    hasNext: start + PAGE_SIZE < matched.length,
    totalElements: matched.length,
  };
}

export function readMockNotification(notificationId: number) {
  notifications = getMockNotifications().map((item) =>
    item.notificationId === notificationId ? { ...item, read: true } : item,
  );
}
