import type { NotificationsState } from "@/hooks/useNotifications";

type SavedView = {
  // 방문 기록마다 다른 값이라, 새로 들어온 화면에는 이어지지 않습니다.
  locationKey: string;
  list: NotificationsState;
  scrollTop: number;
};

// 알림을 눌러 이동하기 전에 보던 화면입니다. 뒤로 오면 이어서 보여 줍니다.
let savedView: SavedView | undefined;

export function saveView(view: SavedView) {
  savedView = view;
}

export function getSavedView(locationKey: string) {
  return savedView?.locationKey === locationKey ? savedView : undefined;
}
