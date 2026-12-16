import type { AuthUser } from "@/apis/auth.types";
import type {
  MatchPreferences,
  OnboardingRequest,
} from "@/apis/onboarding.types";
import { ApiError } from "@/apis/client";
import { authMode } from "@/platform/authConfig.web";
import { requestWithAuth } from "@/services/authSession";

// 온보딩에서 선호값을 받지 않을 때 BE가 저장하는 기본값과 같습니다.
const emptyMatchPreferences: MatchPreferences = {
  sameGenderOnly: false,
  preferredMatchTypes: [],
  activityAreaCodes: [],
  preferredTimeSlots: [],
};

export async function checkNicknameAvailability(
  nickname: string,
  signal: AbortSignal,
): Promise<boolean> {
  if (authMode === "mock") {
    signal.throwIfAborted();
    return nickname !== "테니스조아";
  }

  const query = new URLSearchParams({ nickname });
  const result = await requestWithAuth<{ available: boolean }>(
    `/api/v1/users/nickname-availability?${query}`,
    { signal },
  );

  if (typeof result.available !== "boolean") {
    throw new ApiError(
      "protocol",
      "닉네임 확인 응답 형식이 올바르지 않습니다.",
    );
  }
  return result.available;
}

export async function submitOnboarding(
  payload: OnboardingRequest,
  user: AuthUser,
  signal: AbortSignal,
): Promise<AuthUser> {
  if (authMode === "mock") {
    signal.throwIfAborted();
    const { nickname, ...rest } = payload;
    const profile = { ...rest, ...emptyMatchPreferences };
    return { ...user, nickname, profile, onboardingCompleted: true };
  }

  const saved = await requestWithAuth<AuthUser>("/api/v1/users/me/onboarding", {
    method: "POST",
    json: payload,
    signal,
  });

  if (saved?.id !== user.id || saved.onboardingCompleted !== true) {
    throw new ApiError("protocol", "온보딩 완료 응답을 확인하지 못했습니다.");
  }
  return saved;
}

export async function getOnboardingUser(
  signal: AbortSignal,
): Promise<AuthUser> {
  return requestWithAuth<AuthUser>("/api/v1/users/me", { signal });
}
