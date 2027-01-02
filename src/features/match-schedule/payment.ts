import { ApiError } from "@/apis/client";

// 환불과 문의처럼 놓치면 안 되는 안내는 알림창으로 보여준다.
export type PaymentNotice =
  | { type: "toast"; message: string }
  | { type: "dialog"; title: string; description: string };

// 임시 문구
export const SEAT_TAKEN_NOTICE: PaymentNotice = {
  type: "dialog",
  title: "자리가 먼저 찼어요",
  description:
    "신청이 만료됐어요. 송금하신 참가비는 입금 내역을 확인한 뒤 전액 환불해 드려요.",
};

// 뒤로 가기에는 값을 실을 수 없어, 신청 상세에서 보여줄 안내를 잠시 둔다.
let notice: PaymentNotice | null = null;

export function setPaymentNotice(next: PaymentNotice) {
  notice = next;
}

export function peekPaymentNotice() {
  return notice;
}

export function clearPaymentNotice() {
  notice = null;
}

export function formatFee(amount: number) {
  return `${amount.toLocaleString("ko-KR")}원`;
}

// 「2026년 12월 27일(일) 23:00:12」
export function formatDueDateTime(iso: string) {
  const date = new Date(Date.parse(iso) + 9 * 60 * 60 * 1000);
  const two = (value: number) => String(value).padStart(2, "0");
  const weekday = "일월화수목금토"[date.getUTCDay()];
  return `${date.getUTCFullYear()}년 ${date.getUTCMonth() + 1}월 ${date.getUTCDate()}일(${weekday}) ${two(date.getUTCHours())}:${two(date.getUTCMinutes())}:${two(date.getUTCSeconds())}`;
}

export function toPhoneDigits(value: string) {
  return value.replace(/\D/g, "").slice(0, 11);
}

export function formatPhone(digits: string) {
  if (digits.length <= 3) return digits;
  const middle = digits.length === 11 ? 7 : 6;
  if (digits.length <= middle) {
    return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  }
  return `${digits.slice(0, 3)}-${digits.slice(3, middle)}-${digits.slice(middle)}`;
}

// 서버와 같은 형식 검사
export function isValidPhone(digits: string) {
  return /^01[016789]\d{7,8}$/.test(digits);
}

// 상태가 바뀌어 더 진행할 수 없으면 안내를, 아니면 null을 준다.
// 임시 문구: 결제 실패 안내는 디자인 확정 전이다.
export function getPaymentClosedNotice(error: unknown): PaymentNotice | null {
  const code = error instanceof ApiError ? error.code : undefined;
  if (code === "PAYMENT_DUE_PASSED") {
    return {
      type: "dialog",
      title: "입금 기한이 지났어요",
      description: "이미 송금하셨다면 랠릿 카카오 채널로 문의해 주세요.",
    };
  }
  if (code === "PAYMENT_NOT_PENDING") {
    return { type: "toast", message: "신청 상태가 바뀌었어요" };
  }
  return null;
}
