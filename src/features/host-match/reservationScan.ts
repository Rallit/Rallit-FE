import type { ReservationScanResponse } from "@/apis/reservationScans.types";
import {
  initialCourtReservation,
  normalizeCourtDraft,
  type CourtReservationState,
} from "@/features/court-reservation/form";
import { buildCourtRegisterRequest } from "./request";

function parseHour(value: string | null) {
  if (typeof value !== "string" || !/^\d{2}:00$/.test(value)) return null;
  return Number(value.slice(0, 2));
}

export function mapReservationScan(
  result: ReservationScanResponse,
  now: Date,
): CourtReservationState {
  const { courtCandidates, courtNumber, date, startTime, endTime } = result;
  const candidate = courtCandidates.length === 1 ? courtCandidates[0] : null;

  // 날짜가 없으면 시간만 보존하고, 시간 범위와 순서는 직접 입력과 동일하게 검증한다.
  const draft = normalizeCourtDraft(
    {
      court: buildCourtRegisterRequest(candidate) ? candidate : null,
      courtNumber: typeof courtNumber === "string" ? courtNumber : "",
      date: typeof date === "string" ? date : null,
      startHour: parseHour(startTime),
      endHour: parseHour(endTime),
    },
    now,
  );
  return { draft, errors: initialCourtReservation.errors };
}
