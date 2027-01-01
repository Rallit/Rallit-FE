import type { NotificationItem } from "@/apis/notifications.types";
import {
  getApplicationDetailPath,
  getPaymentPath,
} from "@/features/match-schedule/applicationDetail";
import { getHostMatchPath } from "@/features/match-schedule/hostMatch";
import { RECEIVED_PROPOSALS_PATH } from "@/features/players/proposal";

// 누르면 신청자 관리 화면으로 이동하는 호스트 알림입니다.
const HOST_MATCH_TYPES = [
  "APPLICATION_RECEIVED",
  "PARTICIPATION_CANCELED",
  "MATCH_CONFIRMED",
  "MATCH_CANCELED",
  "MATCH_UNDER_CAPACITY",
  "MATCH_REMINDER",
];

// 누르면 신청 상세 화면으로 이동하는 신청자 알림입니다.
const APPLICATION_TYPES = [
  "APPLICATION_ACCEPTED",
  "APPLICATION_REJECTED",
  "APPLICATION_EXPIRED",
  "PARTICIPATION_CONFIRMED",
  "MATCH_CONFIRMED",
  "MATCH_CANCELED",
  "MATCH_REMINDER",
];

// 보낸 제안 목록으로 이동하는 알림입니다.
const SENT_PROPOSAL_TYPES = [
  "PROPOSAL_ACCEPTED",
  "PROPOSAL_REJECTED",
  "PROPOSAL_EXPIRED",
];

// 이동할 화면이 없는 알림은 undefined입니다.
export function getNotificationPath({
  type,
  category,
  matchId,
  applicationId,
  proposalId,
}: NotificationItem) {
  if (type === "PROPOSAL_RECEIVED") {
    return proposalId === null
      ? RECEIVED_PROPOSALS_PATH
      : `${RECEIVED_PROPOSALS_PATH}/${proposalId}`;
  }
  if (SENT_PROPOSAL_TYPES.includes(type)) return "/players/proposals/sent";

  // 매치 확정·취소와 경기 예정은 호스트와 신청자가 같은 type으로 받아 category를 먼저 봅니다.
  if (category === "HOSTING") {
    return HOST_MATCH_TYPES.includes(type)
      ? getHostMatchPath(matchId)
      : undefined;
  }

  if (applicationId === null) return undefined;
  if (type === "PAYMENT_DUE_SOON") return getPaymentPath(applicationId);
  return APPLICATION_TYPES.includes(type)
    ? getApplicationDetailPath(applicationId)
    : undefined;
}
