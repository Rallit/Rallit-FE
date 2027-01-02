import { ApiError } from "@/apis/client";
import type { MatchListItem, MatchListPage } from "@/apis/matches.types";
import { fetchAllPages } from "@/apis/page";
import type {
  FavoritePlayer,
  PlayerFilter,
  PlayerListPage,
  PlayerProfile,
  RecentPlayer,
} from "@/apis/players.types";
import { authMode } from "@/platform/authConfig.web";
import { requestWithAuth } from "@/services/authSession";

const PAGE_SIZE = 20;

export async function getPlayers(
  filter: PlayerFilter,
  page: number,
  signal: AbortSignal,
): Promise<PlayerListPage> {
  if (import.meta.env.DEV && authMode === "mock") {
    const { createMockPlayerPage } = await import("@/mocks/players");
    signal.throwIfAborted();
    return createMockPlayerPage(filter, page);
  }

  const query = new URLSearchParams({
    page: String(page),
    size: String(PAGE_SIZE),
  });
  if (filter.minNtrp !== undefined)
    query.set("minNtrp", String(filter.minNtrp));
  if (filter.maxNtrp !== undefined)
    query.set("maxNtrp", String(filter.maxNtrp));
  filter.areaCodes?.forEach((code) => query.append("areaCodes", code));
  filter.timeSlots?.forEach((slot) => query.append("timeSlots", slot));

  const result = await requestWithAuth<PlayerListPage>(
    `/api/v1/users/players?${query}`,
    { signal },
  );
  if (
    !Array.isArray(result?.items) ||
    result.page !== page ||
    typeof result.hasNext !== "boolean"
  ) {
    throw new ApiError(
      "protocol",
      "플레이어 목록 응답 형식이 올바르지 않습니다.",
    );
  }
  return result;
}

export async function getRecentPlayers(
  signal: AbortSignal,
): Promise<RecentPlayer[]> {
  if (import.meta.env.DEV && authMode === "mock") {
    const { mockRecentPlayers } = await import("@/mocks/players");
    signal.throwIfAborted();
    return mockRecentPlayers;
  }

  const result = await requestWithAuth<RecentPlayer[]>(
    "/api/v1/users/players/recent",
    { signal },
  );
  if (!Array.isArray(result)) {
    throw new ApiError(
      "protocol",
      "최근 함께한 사람 응답 형식이 올바르지 않습니다.",
    );
  }
  return result;
}

// 랭킹 탭 위쪽에 보일 첫 페이지만 받습니다. 순위가 높은 회원부터 옵니다.
export async function getFavoritePlayers(
  signal: AbortSignal,
): Promise<FavoritePlayer[]> {
  await favoriteChange;
  signal.throwIfAborted();

  if (import.meta.env.DEV && authMode === "mock") {
    const { getMockFavoritePlayers } = await import("@/mocks/players");
    signal.throwIfAborted();
    return getMockFavoritePlayers();
  }

  const result = await requestWithAuth<{ items: FavoritePlayer[] }>(
    `/api/v1/users/me/favorite-players?page=0&size=${PAGE_SIZE}`,
    { signal },
  );
  if (!Array.isArray(result?.items)) {
    throw new ApiError(
      "protocol",
      "관심 플레이어 응답 형식이 올바르지 않습니다.",
    );
  }
  return result.items;
}

export async function getAllFavoritePlayers(
  signal: AbortSignal,
): Promise<FavoritePlayer[]> {
  await favoriteChange;
  signal.throwIfAborted();

  if (import.meta.env.DEV && authMode === "mock") {
    const { getMockFavoritePlayers } = await import("@/mocks/players");
    signal.throwIfAborted();
    return getMockFavoritePlayers();
  }

  return fetchAllPages<FavoritePlayer>(
    "/api/v1/users/me/favorite-players",
    {},
    signal,
  );
}

// 누른 순서대로 저장되게 앞 변경이 끝난 뒤 보내고, 조회도 변경이 끝난 뒤 합니다.
let favoriteChange = Promise.resolve();

export function setFavoritePlayer(
  userId: number,
  favorite: boolean,
): Promise<void> {
  const change = favoriteChange.then(() =>
    requestFavoriteChange(userId, favorite),
  );
  favoriteChange = change.catch(() => {});
  return change;
}

async function requestFavoriteChange(userId: number, favorite: boolean) {
  if (import.meta.env.DEV && authMode === "mock") {
    const { setMockFavoritePlayer } = await import("@/mocks/players");
    setMockFavoritePlayer(userId, favorite);
    return;
  }

  await requestWithAuth(`/api/v1/users/me/favorite-players/${userId}`, {
    method: favorite ? "PUT" : "DELETE",
    expectResult: false,
    signal: AbortSignal.timeout(10_000),
  });
}

export async function getPlayerProfile(
  userId: number,
  signal: AbortSignal,
): Promise<PlayerProfile> {
  await favoriteChange;
  signal.throwIfAborted();

  if (import.meta.env.DEV && authMode === "mock") {
    const { createMockPlayerProfile } = await import("@/mocks/players");
    signal.throwIfAborted();
    return createMockPlayerProfile(userId);
  }

  const profile = await requestWithAuth<PlayerProfile>(
    `/api/v1/users/${userId}/profile`,
    { signal },
  );
  if (profile?.userId !== userId) {
    throw new ApiError(
      "protocol",
      "플레이어 프로필 응답 형식이 올바르지 않습니다.",
    );
  }
  return profile;
}

export async function getHostedMatches(
  userId: number,
  signal: AbortSignal,
): Promise<MatchListItem[]> {
  if (import.meta.env.DEV && authMode === "mock") {
    const { createMockHostedMatches } = await import("@/mocks/players");
    signal.throwIfAborted();
    return createMockHostedMatches(userId);
  }

  return fetchAllPages<MatchListItem>(
    `/api/v1/users/${userId}/hosted-matches`,
    {},
    signal,
  );
}

// 전체 건수만 필요해 한 건만 받습니다.
export async function getHostedMatchCount(
  userId: number,
  signal: AbortSignal,
): Promise<number> {
  if (import.meta.env.DEV && authMode === "mock") {
    const { createMockHostedMatches } = await import("@/mocks/players");
    signal.throwIfAborted();
    return createMockHostedMatches(userId).length;
  }

  const result = await requestWithAuth<Pick<MatchListPage, "totalElements">>(
    `/api/v1/users/${userId}/hosted-matches?page=0&size=1`,
    { signal },
  );
  if (!Number.isSafeInteger(result?.totalElements)) {
    throw new ApiError(
      "protocol",
      "호스팅 매치 건수 응답 형식이 올바르지 않습니다.",
    );
  }
  return result.totalElements;
}
