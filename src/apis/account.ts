import { ApiError } from "@/apis/client";
import { authMode } from "@/platform/authConfig.web";
import { requestWithAuth } from "@/services/authSession";

export type Account = {
  provider: "KAKAO" | "GOOGLE";
  email: string;
  joinedOn: string; // YYYY-MM-DD
};

export async function getAccount(signal: AbortSignal): Promise<Account> {
  if (import.meta.env.DEV && authMode === "mock") {
    const { mockAccount } = await import("@/mocks/account");
    signal.throwIfAborted();
    return mockAccount;
  }

  const result = await requestWithAuth<Account>("/api/v1/users/me/account", {
    signal,
  });
  if (
    (result?.provider !== "KAKAO" && result?.provider !== "GOOGLE") ||
    typeof result.email !== "string" ||
    typeof result.joinedOn !== "string"
  ) {
    throw new ApiError("protocol", "내 계정 응답 형식이 올바르지 않습니다.");
  }
  return result;
}
