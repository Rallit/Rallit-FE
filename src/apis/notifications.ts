import { ApiError } from "@/apis/client";
import type {
  NotificationPage,
  NotificationQuery,
} from "@/apis/notifications.types";
import { authMode } from "@/platform/authConfig.web";
import { requestWithAuth } from "@/services/authSession";

const PAGE_SIZE = 20;

export async function getNotifications(
  query: NotificationQuery,
  page: number,
  signal: AbortSignal,
): Promise<NotificationPage> {
  if (import.meta.env.DEV && authMode === "mock") {
    const { createMockNotificationPage } =
      await import("@/mocks/notifications");
    signal.throwIfAborted();
    return createMockNotificationPage(query, page);
  }

  const params = new URLSearchParams({
    unreadOnly: String(query.unreadOnly),
    page: String(page),
    size: String(PAGE_SIZE),
  });
  if (query.category) params.set("category", query.category);

  const result = await requestWithAuth<NotificationPage>(
    `/api/v1/users/me/notifications?${params}`,
    { signal },
  );
  if (
    !Array.isArray(result?.items) ||
    result.page !== page ||
    typeof result.hasNext !== "boolean"
  ) {
    throw new ApiError("protocol", "알림 목록 응답 형식이 올바르지 않습니다.");
  }
  return result;
}

export async function readNotification(notificationId: number): Promise<void> {
  if (import.meta.env.DEV && authMode === "mock") {
    const { readMockNotification } = await import("@/mocks/notifications");
    readMockNotification(notificationId);
    return;
  }

  await requestWithAuth(`/api/v1/notifications/${notificationId}/read`, {
    method: "PUT",
    expectResult: false,
  });
}
