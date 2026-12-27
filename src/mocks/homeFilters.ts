import type { RecentConditions, SavedTimeResponse } from "@/apis/homeFilters";

// 새로고침하면 처음 상태로 돌아가는 개발용 저장소다.
export const mockHomeFilters: {
  recentConditions: RecentConditions;
  savedTimes: SavedTimeResponse[];
  favoriteAreaCodes: string[];
} = {
  recentConditions: {
    matchTypes: [],
    sameGenderOnly: false,
    minNtrp: null,
    maxNtrp: null,
  },
  savedTimes: [],
  favoriteAreaCodes: [],
};
