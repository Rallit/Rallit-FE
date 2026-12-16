import type { CourtPlace, CourtSearchPage } from "@/apis/courts.types";

// 위치를 전달해도 거리 계산이나 정렬 없이 동일한 테스트 목록을 사용합니다.
const courts: CourtPlace[] = [
  "장충",
  "장총",
  "장칭",
  "반포",
  "잠실",
  "양재",
  "서초",
  "송파",
  "한강",
  "목동",
  "마포",
  "성수",
  "여의도",
  "광진",
  "올림픽",
  "청담",
  "방배",
  "용산",
].map((name, index) => ({
  kakaoPlaceId: `mock-court-${index + 1}`,
  name: `${name} 테니스장`,
  address:
    index < 3 ? "서초구 서초중앙로5길 12" : `서울시 테스트로 ${index + 1}`,
  latitude: 37.5 + index * 0.001,
  longitude: 127.01,
  distanceMeters: null,
  categoryName: "테니스장",
}));

export function createMockCourtSearchPage(
  keyword: string | undefined,
  page: number,
  size: number,
): CourtSearchPage {
  const matches = keyword
    ? courts.filter(({ name }) => name.includes(keyword))
    : courts;
  const start = page * size;
  return {
    items: matches.slice(start, start + size),
    page,
    size,
    hasNext: start + size < matches.length,
    totalElements: matches.length,
  };
}
