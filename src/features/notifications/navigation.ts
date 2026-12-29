import type { NotificationItem } from "@/apis/notifications.types";
import { getHostMatchPath } from "@/features/match-schedule/hostMatch";
import { RECEIVED_PROPOSALS_PATH } from "@/features/players/proposal";

// 누르면 신청자 관리 화면으로 이동하는 호스트 알림입니다.
const HOST_MATCH_TYPES = [
  "APPLICATION_RECEIVED",
  "PARTICIPATION_CANCELED",
  "MATCH_UNDER_CAPACITY",
  "MATCH_REMINDER",
];

// 이동할 화면이 없는 알림은 undefined입니다.
export function getNotificationPath({
  type,
  category,
  matchId,
  proposalId,
}: NotificationItem) {
  if (type === "PROPOSAL_RECEIVED") {
    return proposalId === null
      ? RECEIVED_PROPOSALS_PATH
      : `${RECEIVED_PROPOSALS_PATH}/${proposalId}`;
  }
  if (type === "PROPOSAL_REJECTED" || type === "PROPOSAL_EXPIRED") {
    return "/players/proposals/sent";
  }

  // 경기 예정 알림은 참가자도 같은 type으로 받아 category까지 확인합니다.
  return category === "HOSTING" && HOST_MATCH_TYPES.includes(type)
    ? getHostMatchPath(matchId)
    : undefined;
}
