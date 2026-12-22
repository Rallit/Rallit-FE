import { ApiError } from "@/apis/client";
import { requestImageUpload } from "@/apis/imageUpload";
import type {
  ReservationScanRequest,
  ReservationScanResponse,
} from "@/apis/reservationScans.types";
import { requestWithAuth } from "@/services/authSession";

const scanPath = "/api/v1/host/reservation-scans";
const scanTimeoutMs = 45_000;

export function requestReservationScanUpload(file: File, signal?: AbortSignal) {
  return requestImageUpload(`${scanPath}/uploads`, file, signal);
}

export async function scanReservation(
  { uploadId }: ReservationScanRequest,
  signal?: AbortSignal,
): Promise<ReservationScanResponse> {
  signal?.throwIfAborted();
  const controller = new AbortController();
  // 공용 토큰 갱신을 기다리는 중에도 이 분석 요청만 즉시 종료한다.
  const canceled = new Promise<never>((_, reject) => {
    controller.signal.onabort = () => reject(controller.signal.reason);
  });
  const abort = () => controller.abort(signal?.reason);
  signal?.addEventListener("abort", abort, { once: true });
  const timer = setTimeout(() => {
    controller.abort(
      new ApiError("network", "예약 내역 분석 시간이 초과되었습니다."),
    );
  }, scanTimeoutMs);

  try {
    const request = requestWithAuth<ReservationScanResponse>(scanPath, {
      method: "POST",
      json: { uploadId },
      signal: controller.signal,
    });
    const result = await Promise.race([request, canceled]);
    if (
      (result?.status !== "RECOGNIZED" && result?.status !== "FAILED") ||
      !Array.isArray(result.courtCandidates)
    ) {
      throw new ApiError(
        "protocol",
        "예약 내역 분석 응답 형식이 올바르지 않습니다.",
      );
    }
    return result;
  } finally {
    clearTimeout(timer);
    controller.signal.onabort = null;
    signal?.removeEventListener("abort", abort);
  }
}
