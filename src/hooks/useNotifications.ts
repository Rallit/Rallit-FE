import { useCallback, useEffect, useState } from "react";
import { getNotifications, readNotification } from "@/apis/notifications";
import type {
  NotificationItem,
  NotificationQuery,
} from "@/apis/notifications.types";

export type NotificationsState = {
  query: NotificationQuery;
  key: string;
  items: NotificationItem[];
  // 알림을 불러온 시점. 구간과 시간 표기를 이 시각 기준으로 계산합니다.
  now: Date;
  nextPage: number;
  hasNext: boolean;
  // refreshing은 지금 목록을 보여 주면서 첫 페이지부터 다시 조회하는 상태입니다.
  status: "loading" | "refreshing" | "success" | "error";
};

// 읽음 저장이 끝나기 전에 다시 조회하거나 화면을 나갔다 와도 안 읽은 알림으로 돌아가지 않게 합니다.
const readIds = new Set<number>();

function applyRead(items: NotificationItem[]) {
  return items.map((item) =>
    readIds.has(item.notificationId) ? { ...item, read: true } : item,
  );
}

function initialState(query: NotificationQuery): NotificationsState {
  return {
    query,
    key: JSON.stringify(query),
    items: [],
    now: new Date(),
    nextPage: 0,
    hasNext: false,
    status: "loading",
  };
}

export function useNotifications(
  query: NotificationQuery,
  saved?: NotificationsState,
) {
  // 보관해 둔 목록이 있으면 먼저 보여 주고, 보던 페이지까지 다시 조회합니다.
  const [state, setState] = useState<NotificationsState>(() =>
    saved
      ? { ...saved, items: applyRead(saved.items), status: "refreshing" }
      : initialState(query),
  );

  // 필터가 바뀌면 이전 목록을 비우고 첫 페이지부터 다시 조회합니다.
  if (state.key !== JSON.stringify(query)) setState(initialState(query));

  useEffect(() => {
    if (state.status !== "loading" && state.status !== "refreshing") return;

    const controller = new AbortController();
    const { signal } = controller;

    // 응답과 동시에 읽음 표시나 필터가 바뀌었으면 결과를 버립니다. 바뀐 상태로 다시 조회합니다.
    function finish(next: NotificationsState) {
      setState((current) => (current === state ? next : current));
    }

    async function load() {
      // 재조회할 때는 보고 있던 페이지까지 모두 받은 뒤 목록을 한 번에 바꿉니다.
      const refreshing = state.status === "refreshing";
      let page = refreshing ? 0 : state.nextPage;
      let items = page === 0 ? [] : state.items;
      let hasNext: boolean;

      try {
        do {
          const result = await getNotifications(state.query, page, signal);
          if (signal.aborted) return;

          // 조회하는 사이 새 알림이 오면 다음 페이지에 같은 알림이 다시 올 수 있습니다.
          const ids = new Set(items.map((item) => item.notificationId));
          const added = applyRead(result.items).filter(
            (item) => !ids.has(item.notificationId),
          );
          items = [...items, ...added];
          hasNext = result.hasNext;
          page += 1;
        } while (hasNext && page < state.nextPage);

        finish({
          ...state,
          items,
          now: new Date(),
          nextPage: page,
          hasNext,
          status: "success",
        });
      } catch {
        if (signal.aborted) return;
        // 재조회에 실패하면 다시 시도할 때도 첫 페이지부터 조회합니다.
        finish({
          ...state,
          nextPage: refreshing ? 0 : state.nextPage,
          status: "error",
        });
      }
    }

    void load();
    return () => controller.abort();
  }, [state]);

  // 다음 페이지를 조회하거나, 실패한 조회를 다시 시도합니다.
  const loadMore = useCallback(() => {
    setState((current) =>
      current.status === "error" ||
      (current.status === "success" && current.hasNext)
        ? { ...current, status: "loading" }
        : current,
    );
  }, []);

  function setRead(notificationId: number, read: boolean) {
    if (read) readIds.add(notificationId);
    else readIds.delete(notificationId);

    setState((current) => ({
      ...current,
      items: current.items.map((item) =>
        item.notificationId === notificationId ? { ...item, read } : item,
      ),
    }));
  }

  async function markAsRead({ notificationId, read }: NotificationItem) {
    // 화면이 갱신되기 전에 연달아 눌러도 한 번만 저장합니다.
    if (read || readIds.has(notificationId)) return;

    setRead(notificationId, true);
    try {
      await readNotification(notificationId);
    } catch {
      setRead(notificationId, false);
    }
    // 읽은 알림이 목록에서 빠지면 다음 페이지가 밀리므로 첫 페이지부터 다시 조회합니다.
    // 실패로 받아도 서버에는 저장됐을 수 있어 결과와 관계없이 조회합니다.
    setState((current) =>
      current.query.unreadOnly
        ? {
            ...current,
            status: current.items.length > 0 ? "refreshing" : "loading",
          }
        : current,
    );
  }

  return {
    state,
    items: state.items,
    now: state.now,
    hasNext: state.hasNext,
    status: state.status,
    loadMore,
    markAsRead,
  };
}
