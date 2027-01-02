import type { CourtPlace } from "@/apis/courts.types";
import { LAST_HOUR } from "@/features/match/conditions";

export type ReservationInputMode = "scan" | "manual";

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

export type ReservationErrors = {
  date: boolean;
  startHour: boolean;
  endHour: boolean;
};

export type CourtReservationState = {
  draft: CourtDraft;
  errors: ReservationErrors;
};

export const initialCourtReservation: CourtReservationState = {
  draft: initialCourtDraft,
  errors: { date: false, startHour: false, endHour: false },
};

export type ReservationSelection =
  | { field: "date"; date: string }
  | { field: "startHour" | "endHour"; date: string | null; hour: number };

const MAX_COURT_NUMBER_LENGTH = 20;
export const RESERVABLE_DAYS = 14;
export const HOUR_MS = 60 * 60 * 1000;
const SEOUL_OFFSET_MS = 9 * HOUR_MS;

// 한국 표준시(UTC+9)로 이동한 뒤 UTC 연산만 사용해 기기 시간대의 영향을 피합니다.
function seoulTime(now: Date) {
  return new Date(now.getTime() + SEOUL_OFFSET_MS);
}

export function getReservableDateRange(now = new Date()) {
  const day = seoulTime(now);
  const min = day.toISOString().slice(0, 10);
  day.setUTCDate(day.getUTCDate() + RESERVABLE_DAYS);
  return { min, max: day.toISOString().slice(0, 10) };
}

export function isReservableDate(
  date: string | null,
  now = new Date(),
): date is string {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const { min, max } = getReservableDateRange(now);
  if (date < min || date > max) return false;
  const parsed = new Date(date + "T00:00:00Z");
  return (
    Number.isFinite(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === date
  );
}

export function getMinStartHour(date: string | null, now = new Date()) {
  if (date === null) return 0;
  if (!isReservableDate(date, now)) return LAST_HOUR;
  // 시작 2시간 전 정각부터는 모집이 마감된다. 22시대에는 다음 날 1시부터 가능하다.
  const earliest = seoulTime(now);
  earliest.setUTCHours(earliest.getUTCHours() + 3, 0, 0, 0);
  const firstDay = earliest.toISOString().slice(0, 10);
  if (date < firstDay) return LAST_HOUR;
  return date === firstDay ? earliest.getUTCHours() : 0;
}

export function isSelectableDate(
  date: string | null,
  now = new Date(),
): date is string {
  return date !== null && getMinStartHour(date, now) < LAST_HOUR;
}

export function getSelectableDateRange(now = new Date()) {
  const range = getReservableDateRange(now);
  if (isSelectableDate(range.min, now)) return range;

  const tomorrow = seoulTime(now);
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  return { min: tomorrow.toISOString().slice(0, 10), max: range.max };
}

type ReservationTime = Pick<CourtDraft, "date" | "startHour" | "endHour">;

function validHour(hour: number | null, min: number, max: number) {
  return hour !== null && Number.isInteger(hour) && hour >= min && hour <= max;
}

export function normalizeCourtDraft(
  draft: CourtDraft,
  now = new Date(),
): CourtDraft {
  const { date, startHour, endHour } = draft;
  const min = getMinStartHour(date, now);
  if (min >= LAST_HOUR) {
    return { ...draft, date: null, startHour: null, endHour: null };
  }
  const start = validHour(startHour, min, LAST_HOUR - 1) ? startHour : null;
  const end = validHour(endHour, (start ?? min) + 1, LAST_HOUR)
    ? endHour
    : null;
  if (start === startHour && end === endHour) return draft;
  return { ...draft, startHour: start, endHour: end };
}

// 날짜 만료에 따라 함께 지운 시간은 별도 시간 오류로 표시하지 않습니다.
function normalizeReservation(
  state: CourtReservationState,
  now: Date,
): CourtReservationState {
  const { draft, errors } = state;
  const next = normalizeCourtDraft(draft, now);
  if (next === draft) return state;
  if (draft.date !== next.date) {
    return {
      draft: next,
      errors: { date: true, startHour: false, endHour: false },
    };
  }
  return {
    draft: next,
    errors: {
      ...errors,
      startHour: errors.startHour || draft.startHour !== next.startHour,
      endHour: errors.endHour || draft.endHour !== next.endHour,
    },
  };
}

// 확인 클릭 시에는 만료만 기록하고, 닫기 완료 시 다시 검사한 뒤 선택을 반영합니다.
export function updateReservation(
  state: CourtReservationState,
  now: Date,
  selection?: ReservationSelection,
  phase: "check" | "commit" = "commit",
): CourtReservationState {
  const current = normalizeReservation(state, now);
  if (!selection) return current;

  const { draft, errors } = current;
  const { field, date } = selection;
  if (field === "date") {
    if (!isSelectableDate(date, now)) {
      return { draft, errors: { ...errors, date: true } };
    }
    if (phase === "check") return current;
    return normalizeReservation(
      {
        draft: { ...draft, date },
        errors: { ...errors, date: false },
      },
      now,
    );
  }

  // 시트가 닫히기 전에 날짜가 바뀌거나 만료된 경우 이전 선택을 버립니다.
  if (draft.date !== date) return current;
  const candidate = { ...draft, [field]: selection.hour };
  const next = normalizeCourtDraft(candidate, now);
  if (next[field] === null) {
    return { draft, errors: { ...errors, [field]: true } };
  }
  if (phase === "check") return current;
  return {
    draft: next,
    errors: { ...errors, [field]: false },
  };
}

export function isReservationTimeValid(
  { date, startHour, endHour }: ReservationTime,
  now = new Date(),
) {
  return (
    date !== null &&
    startHour !== null &&
    validHour(startHour, getMinStartHour(date, now), LAST_HOUR - 1) &&
    validHour(endHour, startHour + 1, LAST_HOUR)
  );
}

export function isCourtDraftReady(draft: CourtDraft, now = new Date()) {
  const courtNumber = draft.courtNumber.trim();
  return (
    draft.court !== null &&
    courtNumber.length > 0 &&
    courtNumber.length <= MAX_COURT_NUMBER_LENGTH &&
    isReservationTimeValid(draft, now)
  );
}
