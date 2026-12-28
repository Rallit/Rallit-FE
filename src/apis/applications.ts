import type { MyApplication } from "@/apis/applications.types";
import { fetchAllPages } from "@/apis/page";
import { authMode } from "@/platform/authConfig.web";

const APPLICATIONS_PATH = "/api/v1/users/me/applications";

// 오늘 이후 경기의 진행 중인 신청(참가 확정 포함)
export async function getMyApplications(
  signal?: AbortSignal,
): Promise<MyApplication[]> {
  if (import.meta.env.DEV && authMode === "mock") {
    const { getMockMyApplications } = await import("@/mocks/applications");
    signal?.throwIfAborted();
    return getMockMyApplications();
  }

  return fetchAllPages<MyApplication>(APPLICATIONS_PATH, {}, signal);
}

// 최근 7일 안에 거절·만료·취소된 신청
export async function getClosedApplications(
  signal?: AbortSignal,
): Promise<MyApplication[]> {
  if (import.meta.env.DEV && authMode === "mock") {
    const { getMockClosedApplications } = await import("@/mocks/applications");
    signal?.throwIfAborted();
    return getMockClosedApplications();
  }

  return fetchAllPages<MyApplication>(
    `${APPLICATIONS_PATH}/closed`,
    {},
    signal,
  );
}
