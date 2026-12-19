import type {
  CourtRegisterRequest,
  CourtResponse,
  CourtSearchPage,
  CourtSearchParams,
} from "@/apis/courts.types";
import { ApiError } from "@/apis/client";
import { authMode } from "@/platform/authConfig.web";
import { requestWithAuth } from "@/services/authSession";

export async function getCourts(
  { keyword, location, page = 0, size = 15 }: CourtSearchParams,
  signal?: AbortSignal,
): Promise<CourtSearchPage> {
  const trimmedKeyword = keyword?.trim();
  if (!trimmedKeyword && !location) {
    throw new ApiError("request", "검색어 또는 위치 정보가 필요합니다.");
  }

  const query = new URLSearchParams({
    page: String(page),
    size: String(size),
  });
  if (trimmedKeyword) query.set("keyword", trimmedKeyword);
  if (location) {
    if (
      !Number.isFinite(location.latitude) ||
      !Number.isFinite(location.longitude)
    ) {
      throw new ApiError("request", "위치 정보가 올바르지 않습니다.");
    }
    query.set("latitude", String(location.latitude));
    query.set("longitude", String(location.longitude));
  }

  if (import.meta.env.DEV && authMode === "mock") {
    signal?.throwIfAborted();
    const { createMockCourtSearchPage } = await import("@/mocks/courts");
    signal?.throwIfAborted();
    return createMockCourtSearchPage(trimmedKeyword, page, size);
  }

  const result = await requestWithAuth<CourtSearchPage>(
    `/api/v1/courts/search?${query}`,
    { signal },
  );

  if (!Array.isArray(result?.items)) {
    throw new ApiError("protocol", "코트 검색 응답 형식이 올바르지 않습니다.");
  }

  return result;
}

export async function registerCourt(
  request: CourtRegisterRequest,
  signal?: AbortSignal,
): Promise<CourtResponse> {
  if (import.meta.env.DEV && authMode === "mock") {
    throw new ApiError(
      "configuration",
      "Mock 인증 모드에서는 코트 등록을 지원하지 않습니다.",
    );
  }

  const court = await requestWithAuth<CourtResponse>("/api/v1/courts", {
    method: "POST",
    json: request,
    signal,
  });
  if (!Number.isSafeInteger(court?.courtId) || court.courtId <= 0) {
    throw new ApiError("protocol", "코트 등록 응답 형식이 올바르지 않습니다.");
  }
  return court;
}
