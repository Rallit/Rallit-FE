import { useEffect, useState } from "react";
import { getLastWeekRanking } from "@/apis/rankings";
import type { PreviousRanking } from "@/apis/rankings.types";
import { IconButton } from "@/components/IconButton";
import closeIcon from "../../../assets/icons/close.svg";

const rowClass = "flex justify-between gap-(--spacing-gap-small)";
const pointsClass = "shrink-0 text-(color:--fg-neutral-secondary)";

// 이번 주 순위가 아직 없을 때만 보여 줍니다. 닫으면 랭킹 탭을 다시 열 때까지 숨깁니다.
export function LastWeekResult() {
  const [result, setResult] = useState<PreviousRanking | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    getLastWeekRanking(signal)
      .then((ranking) => {
        if (!signal.aborted) setResult(ranking);
      })
      .catch(() => {
        // 덧붙이는 정보라 불러오지 못하면 카드를 보여 주지 않습니다.
      });

    return () => controller.abort();
  }, []);

  if (!result?.winner) return null;
  const { winner, me } = result;

  return (
    <section
      aria-labelledby="last-week-title"
      className="grid gap-(--spacing-gap-medium) rounded-(--radius-large) bg-(--bg-neutral-default) p-5"
    >
      <div className="flex h-[22px] items-center justify-between">
        <h2
          id="last-week-title"
          className="typography-label-l-bold m-0 text-(color:--fg-neutral-default)"
        >
          지난주 결과
        </h2>
        <IconButton
          aria-label="지난주 결과 닫기"
          icon={closeIcon}
          iconColor="var(--fg-neutral-default)"
          size="small"
          onClick={() => setResult(null)}
          className="-mr-3"
        />
      </div>
      <div className="typography-label-r-bold grid gap-(--spacing-gap-micro) text-(color:--fg-neutral-default)">
        <p className={`m-0 ${rowClass}`}>
          <span className="truncate">1위 {winner.nickname}</span>
          <span className={pointsClass}>{winner.points}P</span>
        </p>
        {me && (
          <p className={`m-0 ${rowClass}`}>
            <span className="text-(color:--fg-accent-default)">
              내 순위 {me.rank}위
            </span>
            <span className={pointsClass}>{me.points}P</span>
          </p>
        )}
      </div>
    </section>
  );
}
