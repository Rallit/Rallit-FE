import { ApiError } from "@/apis/client";
import type {
  HostMatchUser,
  HostParticipant,
  MatchCancelReason,
} from "@/apis/hostMatches.types";

export function getHostMatchPath(matchId: number) {
  return `/host/matches/${matchId}`;
}

export const CANCEL_REASON_LABELS: Record<MatchCancelReason, string> = {
  WEATHER: "날씨 문제",
  COURT_RESERVATION_CHANGED: "코트 예약 취소 또는 변경",
  NOT_ENOUGH_PLAYERS: "인원 부족",
  PERSONAL_SCHEDULE_OR_INJURY: "개인 일정 또는 부상",
  OTHER: "기타(직접 입력)",
};

export const CANCEL_DETAIL_MAX_LENGTH = 100;

export const GENDER_LABELS: Record<HostMatchUser["gender"], string> = {
  MALE: "남성",
  FEMALE: "여성",
};

export function getParticipantLabel({ status }: HostParticipant) {
  if (status === "PAYMENT_PENDING") {
    return "입금 대기 중";
  }
  // 임시 문구: MCH-02 시안에는 없어 MCH-03 문구를 쓴다.
  return status === "PAYMENT_REPORTED" ? "입금 확인중" : "참가자";
}

// 임시 문구: 실패 안내는 디자인 확정 전이다.
const ACTION_ERROR_MESSAGES: Record<string, string> = {
  SEAT_UNAVAILABLE: "남은 자리가 없어요",
  APPLICATION_NOT_PENDING: "이미 처리된 신청이에요",
  APPLICATION_NOT_FOUND: "이미 처리된 신청이에요",
  APPLICATION_NOT_REJECTED: "이미 처리된 신청이에요",
  ACCEPT_DUE_PASSED: "수락 기한이 지난 신청이에요",
  MATCH_NOT_RECRUITING: "모집 중인 매치가 아니에요",
  MATCH_RECRUITMENT_CLOSED: "모집이 마감됐어요",
  MATCH_NOT_UNDER_CAPACITY: "매치 상태가 바뀌었어요",
  MATCH_NO_PARTICIPANTS: "수락한 참가자가 없어요",
  MATCH_NOT_CANCELABLE: "이미 취소됐거나 끝난 매치예요",
  MATCH_CANCEL_CLOSED: "경기가 시작돼 취소할 수 없어요",
};

export function getActionErrorMessage(error: unknown) {
  const code = error instanceof ApiError ? error.code : undefined;
  return (
    (code && ACTION_ERROR_MESSAGES[code]) ??
    "처리하지 못했어요. 다시 시도해주세요"
  );
}
