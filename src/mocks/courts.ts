import type { CourtOption } from "@/features/court-reservation/form";

// 코트 목록 API 제공 전 임시 데이터입니다(Figma 시안 샘플 문구).
export const COURTS_MOCK: readonly CourtOption[] = [
  {
    id: 1,
    name: "장충 테니스장",
    address: "서초구 서초중앙로5길 12",
    imageUrl: null,
  },
  {
    id: 2,
    name: "장총 테니스장",
    address: "서초구 서초중앙로5길 12",
    imageUrl: null,
  },
  {
    id: 3,
    name: "장칭 테니스장",
    address: "서초구 서초중앙로5길 12",
    imageUrl: null,
  },
];
