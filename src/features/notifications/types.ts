export type NotificationCategory = "participating" | "hosting" | "recommended";

export type NotificationItem = {
  id: string;
  category: NotificationCategory;
  title: string;
  description: string;
  /** ISO 8601 문자열 */
  createdAt: string;
  isRead: boolean;
  profile: boolean;
  imageSrc?: string | null;
};

export type NotificationRow = NotificationItem & { timeLabel: string };

export type NotificationSection = "today" | "thisWeek" | "earlier";

export type NotificationGroup = {
  section: NotificationSection;
  label: string;
  items: NotificationRow[];
};
