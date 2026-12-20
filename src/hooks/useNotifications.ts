import { useEffect, useState } from "react";
import type { NotificationItem } from "@/features/notifications/types";
import { authMode } from "@/platform/authConfig.web";

type LoadedNotifications = {
  items: NotificationItem[];
  // 알림을 불러온 시점. 구간과 시간 표기를 이 시각 기준으로 계산합니다.
  now: Date;
};

// 알림 API가 아직 없어서, 목 모드에서만 목 알림을 보여 줍니다.
// 그 외 환경(dev·운영)은 실제 API·DB를 쓰므로 빈 목록을 돌려줍니다.
export function useNotifications() {
  const [{ items, now }, setLoaded] = useState<LoadedNotifications>(() => ({
    items: [],
    now: new Date(),
  }));

  useEffect(() => {
    if (import.meta.env.DEV && authMode === "mock") {
      let cancelled = false;
      void import("@/mocks/notifications").then(
        ({ createMockNotifications }) => {
          if (cancelled) return;
          const loadedAt = new Date();
          setLoaded({
            items: createMockNotifications(loadedAt),
            now: loadedAt,
          });
        },
      );
      return () => {
        cancelled = true;
      };
    }
  }, []);

  const markAsRead = (id: string) => {
    setLoaded((current) => ({
      ...current,
      items: current.items.map((item) =>
        item.id === id ? { ...item, isRead: true } : item,
      ),
    }));
  };

  return { items, now, markAsRead };
}
