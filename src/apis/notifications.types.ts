export type NotificationCategory = "PARTICIPATING" | "HOSTING" | "RECOMMENDED";

export type NotificationItem = {
  notificationId: number;
  type: string;
  category: NotificationCategory;
  title: string;
  body: string;
  /** ISO 8601 문자열 */
  createdAt: string;
  read: boolean;
  profileImageUrl: string | null;
  matchId: number;
  applicationId: number | null;
  proposalId: number | null;
};

export type NotificationQuery = {
  category?: NotificationCategory;
  unreadOnly: boolean;
};

export type NotificationPage = {
  items: NotificationItem[];
  page: number;
  size: number;
  hasNext: boolean;
  totalElements: number;
};
