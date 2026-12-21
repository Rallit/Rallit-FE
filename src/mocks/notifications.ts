import type { NotificationItem } from "@/features/notifications/types";

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

// 현재 시각 기준 오프셋으로 만들어, 언제 열어도 모든 구간이 표시되게 합니다.
export function createMockNotifications(now: Date): NotificationItem[] {
  const ago = (ms: number) => new Date(now.getTime() - ms).toISOString();

  return [
    {
      id: "n1",
      category: "participating",
      title: "호스트가 신청을 수락했어요",
      description: "12.23(수) 14시 · 반포종합운동장 테니스장",
      createdAt: ago(20 * 1000),
      isRead: false,
      profile: false,
    },
    {
      id: "n2",
      category: "recommended",
      title: "새 매치 추천이 있어요",
      description: "12.24(목) 10시 · 장충 테니스장 · NTRP 3.0 이상",
      createdAt: ago(10 * MINUTE_MS),
      isRead: false,
      profile: true,
    },
    {
      id: "n3",
      category: "participating",
      title: "내일 10시",
      description: "장충 테니스장",
      createdAt: ago(3 * HOUR_MS),
      isRead: true,
      profile: true,
    },
    {
      id: "n4",
      category: "hosting",
      title: "00님이 매치를 신청했어요",
      description: "12.23(수) 14시 · 반포종합운동장 테니스장",
      createdAt: ago(1 * DAY_MS),
      isRead: false,
      profile: true,
    },
    {
      id: "n5",
      category: "participating",
      title: "매치가 확정됐어요",
      description: "12.22(화) 19시 · 반포종합운동장 테니스장",
      createdAt: ago(2 * DAY_MS),
      isRead: true,
      profile: false,
    },
    {
      id: "n6",
      category: "hosting",
      title: "인원이 안 찼어요",
      description: "12.21(월) 10시 · 장충 테니스장",
      createdAt: ago(6 * DAY_MS),
      isRead: true,
      profile: false,
    },
    {
      id: "n7",
      category: "participating",
      title: "매치가 확정됐어요",
      description: "12.20(일) 15시 · 반포종합운동장 테니스장",
      createdAt: ago(7 * DAY_MS),
      isRead: true,
      profile: false,
    },
    {
      id: "n8",
      category: "hosting",
      title: "00님이 매치를 신청했어요",
      description: "12.18(금) 14시 · 장충 테니스장",
      createdAt: ago(13 * DAY_MS),
      isRead: false,
      profile: true,
    },
    {
      id: "n9",
      category: "recommended",
      title: "새 매치 추천이 있어요",
      description: "12.15(화) 10시 · 반포종합운동장 테니스장",
      createdAt: ago(14 * DAY_MS),
      isRead: true,
      profile: true,
    },
    {
      id: "n10",
      category: "participating",
      title: "매치가 취소됐어요",
      description: "12.10(목) 14시 · 장충 테니스장",
      createdAt: ago(21 * DAY_MS),
      isRead: true,
      profile: false,
    },
    {
      id: "n11",
      category: "hosting",
      title: "00님이 매치를 신청했어요",
      description: "12.01(화) 19시 · 반포종합운동장 테니스장",
      createdAt: ago(28 * DAY_MS),
      isRead: true,
      profile: true,
    },
  ];
}
