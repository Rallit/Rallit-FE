import type { RecommendedMatch } from "@/features/home/recommendations";

export const RECOMMENDED_MATCHES_MOCK: readonly RecommendedMatch[] = Array.from(
  { length: 5 },
  (_, index) => ({
    id: String(index + 1),
    dateLabel: "12.23 (토) 14시",
    courtName: `반포종합운동장 테니스장 ${index + 1}코트`,
    courtImagePath: null,
    matchType: "복식",
    skillLevel: "NTRP 3.0 이상",
    price: 20000,
    participantCount: 2,
    capacity: 4,
    recruitmentLabel: index === 1 ? "매치 확정" : "모집중",
  }),
);
