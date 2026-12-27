import { ApiError } from "@/apis/client";
import type { ReservationScanResponse } from "@/apis/reservationScans.types";
import {
  initialCourtReservation,
  normalizeCourtDraft,
  type CourtReservationState,
} from "@/features/court-reservation/form";
import type { ScanState } from "@/hooks/useReservationScan";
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

export function getScanMessage(scan: ScanState) {
  if (scan.status !== "failed") return null;
  if ("failureReason" in scan) {
    switch (scan.failureReason) {
      case "NOT_RESERVATION":
        return "예약 내역을 찾지 못했어요. 예약 완료 화면을 캡처해 올려 주세요.";
      case "CANCELED":
        return "취소된 예약이에요. 예약 상태를 확인해 주세요.";
      case "MULTIPLE_RESERVATIONS":
        return "예약이 여러 건 보여요. 매치를 열 예약 한 건만 나오게 캡처해 주세요.";
      default:
        return "사진을 인식하지 못했어요. 아래에서 입력해 주세요.";
    }
  }

  const { error } = scan;
  if (error instanceof ApiError) {
    switch (error.status) {
      case 403:
        return "예약 내역을 분석할 권한이 없어요. 아래에서 직접 입력해 주세요.";
      case 409:
        if (error.code === "IMAGE_UPLOAD_NOT_READY")
          return "사진 업로드가 완료되지 않았어요. 사진을 다시 첨부해 주세요.";
        if (error.code === "IMAGE_UPLOAD_ALREADY_USED")
          return "이미 분석이 끝났어요. 다시 분석하려면 사진을 새로 첨부해 주세요.";
        break;
      case 410:
        return "사진 업로드가 만료됐어요. 사진을 다시 첨부해 주세요.";
      case 429:
        return "예약 내역 분석 요청이 제한됐어요. 아래에서 직접 입력해 주세요";
      case 503:
        if (error.code === "COMMON503")
          return "지금은 서버가 혼잡해요. 아래에서 직접 입력해 주세요.";
    }
  }
  return "예약 내역을 분석할 수 없어요. 아래에서 직접 입력해 주세요";
}
