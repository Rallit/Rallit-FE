import { ApiError } from "@/apis/client";
import type { MatchType } from "@/apis/matches.types";
import { authMode } from "@/platform/authConfig.web";
import { requestWithAuth } from "@/services/authSession";

// 조건을 저장한 적이 없으면 matchTypes는 빈 배열, NTRP는 null로 온다.
export type RecentConditions = {
  matchTypes: MatchType[];
  sameGenderOnly: boolean;
  minNtrp: number | null;
  maxNtrp: number | null;
};

// 시각은 "HH:00" 형식이고, 자정에 끝나면 "24:00"이다.
export type SavedTimeResponse = {
  id: number;
  startTime: string;
  endTime: string;
};

export type SavedTimeRequest = Omit<SavedTimeResponse, "id">;

const recentConditionsPath = "/api/v1/users/me/recent-conditions";
const savedTimesPath = "/api/v1/users/me/saved-times";
const favoriteAreasPath = "/api/v1/users/me/favorite-areas";

export async function getRecentConditions(
  signal: AbortSignal,
): Promise<RecentConditions> {
  if (import.meta.env.DEV && authMode === "mock") {
    const { mockHomeFilters } = await import("@/mocks/homeFilters");
    signal.throwIfAborted();
    return mockHomeFilters.recentConditions;
  }

  const result = await requestWithAuth<RecentConditions>(recentConditionsPath, {
    signal,
  });
  if (!Array.isArray(result?.matchTypes)) {
    throw new ApiError("protocol", "이전 조건 응답 형식이 올바르지 않습니다.");
  }
  return result;
}

// 보낸 값으로 전체를 교체하므로 네 값을 모두 보낸다.
export async function saveRecentConditions(
  conditions: RecentConditions,
): Promise<void> {
  if (import.meta.env.DEV && authMode === "mock") {
    const { mockHomeFilters } = await import("@/mocks/homeFilters");
    mockHomeFilters.recentConditions = conditions;
    return;
  }

  await requestWithAuth<RecentConditions>(recentConditionsPath, {
    method: "PUT",
    json: conditions,
  });
}

export async function getSavedTimes(
  signal: AbortSignal,
): Promise<SavedTimeResponse[]> {
  if (import.meta.env.DEV && authMode === "mock") {
    const { mockHomeFilters } = await import("@/mocks/homeFilters");
    signal.throwIfAborted();
    return mockHomeFilters.savedTimes;
  }

  const result = await requestWithAuth<SavedTimeResponse[]>(savedTimesPath, {
    signal,
  });
  if (!Array.isArray(result)) {
    throw new ApiError(
      "protocol",
      "저장한 시간 응답 형식이 올바르지 않습니다.",
    );
  }
  return result;
}

export async function createSavedTime(
  time: SavedTimeRequest,
): Promise<SavedTimeResponse> {
  if (import.meta.env.DEV && authMode === "mock") {
    const { mockHomeFilters } = await import("@/mocks/homeFilters");
    const saved = { id: Date.now(), ...time };
    mockHomeFilters.savedTimes = [...mockHomeFilters.savedTimes, saved];
    return saved;
  }

  const result = await requestWithAuth<SavedTimeResponse>(savedTimesPath, {
    method: "POST",
    json: time,
  });
  if (!Number.isSafeInteger(result?.id)) {
    throw new ApiError(
      "protocol",
      "저장한 시간 응답 형식이 올바르지 않습니다.",
    );
  }
  return result;
}

export async function deleteSavedTime(id: number): Promise<void> {
  if (import.meta.env.DEV && authMode === "mock") {
    const { mockHomeFilters } = await import("@/mocks/homeFilters");
    mockHomeFilters.savedTimes = mockHomeFilters.savedTimes.filter(
      (time) => time.id !== id,
    );
    return;
  }

  await requestWithAuth(`${savedTimesPath}/${id}`, {
    method: "DELETE",
    expectResult: false,
  });
}

// 즐겨찾기한 자치구 코드 목록을 돌려준다.
export async function getFavoriteAreaCodes(
  signal: AbortSignal,
): Promise<string[]> {
  if (import.meta.env.DEV && authMode === "mock") {
    const { mockHomeFilters } = await import("@/mocks/homeFilters");
    signal.throwIfAborted();
    return mockHomeFilters.favoriteAreaCodes;
  }

  const result = await requestWithAuth<{ code: string; name: string }[]>(
    favoriteAreasPath,
    { signal },
  );
  if (!Array.isArray(result)) {
    throw new ApiError("protocol", "즐겨찾기 응답 형식이 올바르지 않습니다.");
  }
  return result.map(({ code }) => code);
}

// 추가와 해제는 여러 번 보내도 결과가 같다.
export async function setFavoriteArea(
  areaCode: string,
  favorite: boolean,
): Promise<void> {
  if (import.meta.env.DEV && authMode === "mock") {
    const { mockHomeFilters } = await import("@/mocks/homeFilters");
    const others = mockHomeFilters.favoriteAreaCodes.filter(
      (code) => code !== areaCode,
    );
    mockHomeFilters.favoriteAreaCodes = favorite
      ? [...others, areaCode]
      : others;
    return;
  }

  const path = `${favoriteAreasPath}/${areaCode}`;
  // 해제는 본문 없이 204로 응답한다.
  if (favorite) await requestWithAuth(path, { method: "PUT" });
  else await requestWithAuth(path, { method: "DELETE", expectResult: false });
}
