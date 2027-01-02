import type { ApplicationDetail } from "@/apis/applications.types";
import { ApiError } from "@/apis/client";

const KST_OFFSET_MS = 9 * 60 * 60 * 1000;
const MINUTE_MS = 60 * 1000;

export function getApplicationDetailPath(applicationId: number) {
  return `/applications/${applicationId}`;
}

export const APPLICATION_DETAIL_PATH = "/applications/:applicationId";

export function getPaymentPath(applicationId: number) {
  return `${getApplicationDetailPath(applicationId)}/payment`;
}

export const PAYMENT_PATH = "/applications/:applicationId/payment";

function toKst(iso: string) {
  const date = new Date(Date.parse(iso) + KST_OFFSET_MS);
  const hour = date.getUTCHours();
  return {
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
    hour,
    minute: String(date.getUTCMinutes()).padStart(2, "0"),
    period: hour < 12 ? "오전" : "오후",
    hour12: hour % 12 || 12,
  };
}

// 「8월 26일 14:36」
function formatStepTime(iso: string) {
  const { month, day, hour, minute } = toKst(iso);
  return `${month}월 ${day}일 ${String(hour).padStart(2, "0")}:${minute}`;
}

// 「27일 오후 12:36」
function formatDue(iso: string) {
  const { day, period, hour12, minute } = toKst(iso);
  return `${day}일 ${period} ${hour12}:${minute}`;
}

// 「27일 오후 2시」
function formatStart(iso: string) {
  const { day, period, hour12, minute } = toKst(iso);
  const time = minute === "00" ? `${hour12}시` : `${hour12}시 ${minute}분`;
  return `${day}일 ${period} ${time}`;
}

// 결제까지 남은 시간 「23시간 36분 남음」. 기한이 지났으면 표시하지 않는다.
export function formatRemaining(dueAt: string, now: number) {
  const minutes = Math.ceil((Date.parse(dueAt) - now) / MINUTE_MS);
  if (minutes <= 0) return null;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  const duration = [hours && `${hours}시간`, rest && `${rest}분`]
    .filter(Boolean)
    .join(" ");
  return `${duration} 남음`;
}

type Summary = {
  badge: string;
  variant: "neutral" | "blue-inverse" | "alert";
  title: string;
  description?: string;
};

export function isCanceledByHost({ status, cancellation }: ApplicationDetail) {
  return status === "CANCELED" && cancellation?.reason === "MATCH_CANCELED";
}

// 결제 정보를 입력해 송금만 남은 상태. 자리가 찬 신청은 제외한다.
export function isAwaitingDeposit({ status, payment }: ApplicationDetail) {
  return (
    status === "PAYMENT_PENDING" &&
    Boolean(payment?.payerName) &&
    payment?.seatAvailable !== false
  );
}

export function getApplicationSummary(detail: ApplicationDetail): Summary {
  switch (detail.status) {
    case "PENDING":
      return {
        badge: "수락 대기",
        variant: "neutral",
        title: "호스트 답변을 기다리는 중",
        description: "24시간 내로 답변이 올 거예요",
      };
    case "PAYMENT_PENDING":
      // 임시 문구: 자리가 찬 상태는 시안이 없다.
      if (detail.payment?.seatAvailable === false) {
        return {
          badge: "결제 대기",
          variant: "neutral",
          title: "자리가 모두 찼어요",
          description: "지금은 참가비를 송금하지 마세요",
        };
      }
      if (isAwaitingDeposit(detail)) {
        return {
          badge: "입금 대기",
          variant: "neutral",
          title: "호스트가 매치를 수락했어요",
          description: "입금 기한까지 참가비를 송금해 주세요.",
        };
      }
      return {
        badge: "결제 대기",
        variant: "neutral",
        title: detail.payment
          ? `${formatDue(detail.payment.paymentDueAt)}까지 결제`
          : "결제를 기다리는 중",
        description: "결제해야 참가가 확정돼요",
      };
    case "PAYMENT_REPORTED":
      return {
        badge: "입금 확인중",
        variant: "neutral",
        title: "입금 확인 요청이 완료되었어요",
        description: "입금 내역 확인 후 매치 참여가 확정돼요.",
      };
    case "CONFIRMED":
      return {
        badge: "참가확정",
        variant: "blue-inverse",
        title: `${formatStart(detail.match.startsAt)} 매치 확정!`,
        description: "시간에 맞춰 매치 장소에 도착해주세요",
      };
    // 임시 문구: 거절, 만료, 내가 취소한 신청은 시안이 없다.
    case "REJECTED":
      return {
        badge: "거절",
        variant: "neutral",
        title: "호스트가 신청을 거절했어요",
      };
    case "EXPIRED":
      return {
        badge: "만료",
        variant: "neutral",
        title: "만료된 신청이에요",
        // 수락된 뒤 만료됐으면 송금했을 수 있다.
        description: detail.acceptedAt
          ? "송금하셨는데 환불 안내를 받지 못했다면 랠릿 카카오 채널로 문의해 주세요."
          : undefined,
      };
    case "CANCELED":
      return isCanceledByHost(detail)
        ? {
            badge: "취소된 매치",
            variant: "alert",
            title: "호스트가 매치를 취소했어요.",
            description: "취소된 매치는 마이페이지에서 확인할 수 있어요.",
          }
        : { badge: "취소", variant: "neutral", title: "취소한 신청이에요" };
  }
}

export type ApplicationStep = {
  label: string;
  done: boolean;
  time?: string;
};

// 진행 단계는 확정 전의 신청에만 보여준다.
export function getApplicationSteps(
  detail: ApplicationDetail,
): ApplicationStep[] | null {
  const { status, appliedAt, acceptedAt, payment } = detail;
  if (
    status !== "PENDING" &&
    status !== "PAYMENT_PENDING" &&
    status !== "PAYMENT_REPORTED"
  ) {
    return null;
  }
  const reported = status === "PAYMENT_REPORTED";
  const step = (label: string, done: boolean, iso?: string) => ({
    label,
    done,
    time: iso && formatStepTime(iso),
  });

  return [
    step("참가 신청", true, appliedAt),
    step("호스트의 수락", status !== "PENDING", acceptedAt),
    step(
      reported || isAwaitingDeposit(detail) ? "입금 확인 요청" : "결제",
      reported,
      payment?.paymentReportedAt,
    ),
    step("참가확정", false),
  ];
}

// 입금 확인중과 참가 확정의 취소는 환불 기능이 생긴 뒤에 연다.
export function canCancelApplication(
  { status, match }: ApplicationDetail,
  now: number,
) {
  return (
    (status === "PENDING" || status === "PAYMENT_PENDING") &&
    Date.parse(match.startsAt) > now
  );
}

// 임시 문구: 취소 실패 안내는 디자인 확정 전이다.
export function getCancelErrorMessage(error: unknown) {
  const code = error instanceof ApiError ? error.code : undefined;
  if (code === "APPLICATION_NOT_CANCELABLE") {
    return "지금 상태에서는 취소할 수 없어요";
  }
  if (code === "APPLICATION_CANCEL_CLOSED") {
    return "경기가 시작돼 취소할 수 없어요";
  }
  return "처리하지 못했어요. 다시 시도해주세요";
}
