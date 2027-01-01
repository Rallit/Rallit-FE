import { useState } from "react";
import type { RankingPeriod } from "@/apis/rankings.types";
import { FilterChip } from "@/components/FilterChip";
import { FavoritePlayers } from "@/components/ranking/FavoritePlayers";
import { LastWeekResult } from "@/components/ranking/LastWeekResult";
import { RankingCards } from "@/components/ranking/RankingCards";
import { RankingTable } from "@/components/ranking/RankingTable";
import { useAuthContext } from "@/hooks/useAuthContext";
import { useRankings } from "@/hooks/useRankings";

const PERIODS: { value: RankingPeriod; label: string }[] = [
  { value: "MONTH", label: "월간" },
  { value: "WEEK", label: "주간" },
];

export function RankingTab() {
  const { authState } = useAuthContext();
  const [period, setPeriod] = useState<RankingPeriod>("MONTH");
  // 월간/주간 칩과 상관없이 언제나 이번 주 순위입니다.
  const weekly = useRankings("WEEK", "POINTS");
  const noWeeklyRanking =
    weekly.state.status === "success" &&
    weekly.state.rankings.players.items.length === 0;
  const userId = authState.status === "authenticated" ? authState.user.id : 0;

  return (
    <div
      id="players-panel"
      role="tabpanel"
      aria-labelledby="players-tab-ranking"
      className="grid gap-4 pb-20"
    >
      <FavoritePlayers />
      <RankingCards period={period} weekly={weekly} />
      {noWeeklyRanking && <LastWeekResult />}
      <div
        role="group"
        aria-label="집계 기간"
        className="flex gap-(--spacing-gap-small)"
      >
        {PERIODS.map(({ value, label }) => (
          <FilterChip
            key={value}
            label={label}
            selected={period === value}
            onClick={() => setPeriod(value)}
          />
        ))}
      </div>
      <RankingTable period={period} userId={userId} />
    </div>
  );
}
