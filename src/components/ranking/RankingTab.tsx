import { useState } from "react";
import type { RankingPeriod } from "@/apis/rankings.types";
import { FilterChip } from "@/components/FilterChip";
import { RankingTable } from "@/components/ranking/RankingTable";
import { useAuthContext } from "@/hooks/useAuthContext";

const PERIODS: { value: RankingPeriod; label: string }[] = [
  { value: "MONTH", label: "월간" },
  { value: "WEEK", label: "주간" },
];

export function RankingTab() {
  const { authState } = useAuthContext();
  const [period, setPeriod] = useState<RankingPeriod>("MONTH");
  const userId = authState.status === "authenticated" ? authState.user.id : 0;

  return (
    <div
      id="players-panel"
      role="tabpanel"
      aria-labelledby="players-tab-ranking"
      className="grid gap-(--spacing-gap-large) pt-3 pb-12"
    >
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
