import type { EndedMatch } from "@/features/home/endedMatches";
import { formatMatchStart } from "@/features/match-detail/format";

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;

const samples = [
  {
    remainingMs: 3 * MINUTE_MS,
    courtName: "반포종합운동장 테니스장 1코트",
    matchType: "남자복식",
    skillLevel: "NTRP 3.0 이상",
  },
  {
    remainingMs: HOUR_MS + 2 * MINUTE_MS,
    courtName: "올림픽공원 테니스경기장 실외 보조 12코트",
    matchType: "혼합복식",
    skillLevel: "NTRP 2.5~3.5",
  },
  {
    remainingMs: 52 * HOUR_MS + 32 * MINUTE_MS,
    courtName: "양재 테니스장 3코트",
    matchType: "단식, 랠리",
    skillLevel: "NTRP 무관",
  },
];

// 홈과 목록이 같은 마감 시각을 보도록 한 번만 만든다.
let cached: EndedMatch[] | undefined;

export function createMockEndedMatches(now: Date): EndedMatch[] {
  return (cached ??= samples.map(({ remainingMs, ...match }, index) => {
    const deadline = now.getTime() + remainingMs;
    const start = deadline - 74 * HOUR_MS;

    return {
      ...match,
      id: String(index + 1),
      dateLabel: formatMatchStart(
        new Date(start - (start % HOUR_MS)).toISOString(),
      ),
      courtImagePath: null,
      resultDeadlineAt: new Date(deadline).toISOString(),
    };
  }));
}
