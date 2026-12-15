import type { CourtPlace } from "@/apis/courts.types";

// 코트 등록 입력값
export type CourtDraft = {
  court: CourtPlace | null;
  courtNumber: string;
  date: string | null;
  startHour: number | null;
  endHour: number | null;
};

export const initialCourtDraft: CourtDraft = {
  court: null,
  courtNumber: "",
  date: null,
  startHour: null,
  endHour: null,
};

export function isCourtDraftReady(draft: CourtDraft) {
  return (
    draft.court !== null &&
    draft.courtNumber.trim() !== "" &&
    draft.date !== null &&
    draft.startHour !== null &&
    draft.endHour !== null
  );
}

export const RESERVABLE_DAYS = 14;

function toDateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

// 오늘부터 2주(오늘 + 14일)까지 예약 일자로 선택할 수 있습니다.
export function getReservableDateRange(today = new Date()) {
  const last = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() + RESERVABLE_DAYS,
  );

  return {
    min: toDateKey(today),
    max: toDateKey(last),
  };
}
