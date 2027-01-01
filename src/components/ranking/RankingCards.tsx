import { useState } from "react";
import type { RankingPeriod } from "@/apis/rankings.types";
import { CarouselIndicator } from "@/components/CarouselIndicator";
import { MatchLoadError } from "@/components/home/MatchLoadError";
import { MyRankingCard } from "@/components/ranking/MyRankingCard";
import { WeeklyTopCard } from "@/components/ranking/WeeklyTopCard";
import { useDragScroll } from "@/hooks/useDragScroll";
import type { useRankings } from "@/hooks/useRankings";

const itemClass =
  "h-[230px] w-full shrink-0 snap-center rounded-(--radius-large) shadow-[0_2px_30px_var(--gray-alpha-200)]";

export function RankingCards({
  period,
  weekly: { state, retry },
}: {
  period: RankingPeriod;
  weekly: ReturnType<typeof useRankings>;
}) {
  const [page, setPage] = useState(1);
  const drag = useDragScroll<HTMLDivElement>();

  return (
    <div className="flex min-w-0 flex-col items-center gap-(--spacing-gap-micro)">
      {/* 카드 폭은 최대 319px입니다. 그림자가 잘리지 않게 위아래를 30px씩 넓힙니다. */}
      <div
        {...drag}
        role="group"
        aria-label="랭킹 카드"
        tabIndex={0}
        onScroll={({ currentTarget: list }) =>
          setPage(
            list.scrollLeft > (list.scrollWidth - list.clientWidth) / 2 ? 2 : 1,
          )
        }
        className="relative -mx-(--unit-16) -my-[30px] box-border flex w-[calc(100%+2*var(--unit-16))] snap-x snap-mandatory gap-4 overflow-x-auto px-[max(28px,calc(50%-143.5px))] py-[30px] scrollbar-none select-none"
      >
        <div className={itemClass}>
          {state.status === "success" ? (
            <WeeklyTopCard rankings={state.rankings} />
          ) : (
            <div className="grid size-full place-items-center rounded-(--radius-large) bg-(--bg-neutral-default)">
              {state.status === "loading" ? (
                <p
                  role="status"
                  className="typography-label-r-regular m-0 text-(color:--fg-neutral-tertiary)"
                >
                  이번 주 순위를 불러오는 중이에요.
                </p>
              ) : (
                <MatchLoadError
                  message="이번 주 순위를 불러오지 못했어요."
                  onRetry={retry}
                />
              )}
            </div>
          )}
        </div>
        <div className={itemClass}>
          <MyRankingCard period={period} />
        </div>
      </div>
      <CarouselIndicator currentPage={page} totalPages={2} />
    </div>
  );
}
