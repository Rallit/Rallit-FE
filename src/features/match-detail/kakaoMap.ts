import type { MatchCourt } from "@/apis/matches.types";

const KAKAO_MAP_LINK = "https://map.kakao.com/link/map";

export type CourtLocation = Pick<
  MatchCourt,
  "name" | "latitude" | "longitude" | "kakaoPlaceId"
>;

export function getKakaoMapUrl({
  name,
  latitude,
  longitude,
  kakaoPlaceId,
}: CourtLocation) {
  const placeId = kakaoPlaceId?.trim();
  if (placeId) return `${KAKAO_MAP_LINK}/${encodeURIComponent(placeId)}`;

  return `${KAKAO_MAP_LINK}/${encodeURIComponent(name)},${latitude},${longitude}`;
}
