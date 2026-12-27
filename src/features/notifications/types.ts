import type { NotificationItem } from "@/apis/notifications.types";

export type NotificationRow = NotificationItem & { timeLabel: string };

export type NotificationSection = "today" | "thisWeek" | "earlier";

export type NotificationGroup = {
  section: NotificationSection;
  label: string;
  items: NotificationRow[];
};
