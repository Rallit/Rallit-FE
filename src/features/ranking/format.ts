type MatchRecord = { wins: number; draws: number; losses: number };

// 비긴 매치가 있을 때만 무승부를 함께 보여 줍니다.
export function formatRecord({ wins, draws, losses }: MatchRecord) {
  return `${wins}승 ${draws > 0 ? `${draws}무 ` : ""}${losses}패`;
}

export function formatRankChange(change: number | null) {
  if (!change) return { text: "–", label: "순위 변동 없음" };
  return change > 0
    ? { text: `▲${change}`, label: `${change}계단 상승` }
    : { text: `▼${-change}`, label: `${-change}계단 하락` };
}
