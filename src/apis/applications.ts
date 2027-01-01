import type {
  ApplicationDetail,
  MyApplication,
  PaymentInfoRequest,
  PaymentReportResult,
} from "@/apis/applications.types";
import { ApiError } from "@/apis/client";
import { fetchAllPages } from "@/apis/page";
import { authMode } from "@/platform/authConfig.web";
import { requestWithAuth } from "@/services/authSession";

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

export async function getApplicationDetail(
  applicationId: number,
  signal?: AbortSignal,
): Promise<ApplicationDetail> {
  if (import.meta.env.DEV && authMode === "mock") {
    const { getMockApplicationDetail } = await import("@/mocks/applications");
    signal?.throwIfAborted();
    return getMockApplicationDetail(applicationId);
  }

  const data = await requestWithAuth<ApplicationDetail>(
    `/api/v1/applications/${applicationId}`,
    { signal },
  );
  if (data?.applicationId !== applicationId || !data.match?.court) {
    throw new ApiError("protocol", "신청 상세 응답 형식이 올바르지 않습니다.");
  }
  return data;
}

// 취소 사유는 고르는 화면이 없어 보내지 않는다.
export async function cancelApplication(applicationId: number): Promise<void> {
  if (import.meta.env.DEV && authMode === "mock") {
    const { cancelMockApplication } = await import("@/mocks/applications");
    return cancelMockApplication(applicationId);
  }

  // 응답이 없으면 처리 중 상태가 풀리지 않으므로 시간 제한을 둔다.
  await requestWithAuth(`/api/v1/applications/${applicationId}/cancel`, {
    method: "POST",
    signal: AbortSignal.timeout(10_000),
    expectResult: false,
  });
}

export async function submitPaymentInfo(
  applicationId: number,
  body: PaymentInfoRequest,
): Promise<void> {
  if (import.meta.env.DEV && authMode === "mock") {
    const { submitMockPaymentInfo } = await import("@/mocks/applications");
    return submitMockPaymentInfo(applicationId, body.name);
  }

  await requestWithAuth(`/api/v1/applications/${applicationId}/payment-info`, {
    method: "POST",
    json: body,
    signal: AbortSignal.timeout(10_000),
    expectResult: false,
  });
}

export async function changeDepositorName(
  applicationId: number,
  depositorName: string,
): Promise<void> {
  if (import.meta.env.DEV && authMode === "mock") {
    const { changeMockDepositorName } = await import("@/mocks/applications");
    return changeMockDepositorName(applicationId, depositorName);
  }

  await requestWithAuth(
    `/api/v1/applications/${applicationId}/depositor-name`,
    {
      method: "PUT",
      json: { depositorName },
      signal: AbortSignal.timeout(10_000),
      expectResult: false,
    },
  );
}

export async function reportPayment(
  applicationId: number,
): Promise<PaymentReportResult> {
  if (import.meta.env.DEV && authMode === "mock") {
    const { reportMockPayment } = await import("@/mocks/applications");
    return reportMockPayment(applicationId);
  }

  return requestWithAuth<PaymentReportResult>(
    `/api/v1/applications/${applicationId}/report-payment`,
    { method: "POST", signal: AbortSignal.timeout(10_000) },
  );
}
