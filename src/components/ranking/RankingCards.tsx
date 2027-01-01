import { useRef, useState } from "react";
import type { RankingPeriod } from "@/apis/rankings.types";
import { CarouselIndicator } from "@/components/CarouselIndicator";
import { MatchLoadError } from "@/components/home/MatchLoadError";
import { MyRankingCard } from "@/components/ranking/MyRankingCard";
import { WeeklyTopCard } from "@/components/ranking/WeeklyTopCard";
import { useDragScroll } from "@/hooks/useDragScroll";
import type { useRankings } from "@/hooks/useRankings";

const itemClass = "h-[230px] w-full shrink-0 snap-center";

export function RankingCards({
  period,
  weekly: { state, retry },
}: {
  period: RankingPeriod;
  weekly: ReturnType<typeof useRankings>;
}) {
  const [page, setPage] = useState(1);
  const drag = useDragScroll<HTMLDivElement>();
  const holding = useRef(false);
  const [grabbed, setGrabbed] = useState(false);
  // 끄는 동안 카드가 살짝 작아지고, 놓으면 튕기듯 제자리로 돌아옵니다.
  // 멈출 위치 계산에 영향이 없도록 안쪽 카드의 크기만 바꿉니다.
  const cardClass = `size-full rounded-(--radius-large) shadow-[0_2px_30px_var(--gray-alpha-200)] motion-safe:transition-[scale] ${
    grabbed
      ? "motion-safe:scale-94 duration-150 ease-out"
      : "duration-300 ease-[cubic-bezier(0.34,2.2,0.64,1)]"
  }`;

  const hold = () => {
    holding.current = true;
  };
  const release = () => {
    holding.current = false;
    setGrabbed(false);
  };

  return (
    <div className="flex min-w-0 flex-col items-center gap-(--spacing-gap-micro)">
      {/* 카드 양옆은 28px입니다. 그림자가 잘리지 않게 위아래를 30px씩 넓힙니다. */}
      <div
        {...drag}
        role="group"
        aria-label="랭킹 카드"
        tabIndex={0}
        onTouchStart={hold}
        onTouchEnd={release}
        onTouchCancel={release}
        onMouseDown={hold}
        onMouseUp={release}
        onMouseLeave={release}
        onScroll={({ currentTarget: list }) => {
          // 위아래로 스크롤하거나 누르기만 할 때는 작아지지 않습니다.
          if (holding.current) setGrabbed(true);
          setPage(
            list.scrollLeft > (list.scrollWidth - list.clientWidth) / 2 ? 2 : 1,
          );
        }}
        className="relative -mx-(--unit-16) -my-[30px] box-border flex w-[calc(100%+2*var(--unit-16))] snap-x snap-mandatory gap-4 overflow-x-auto px-7 py-[30px] scrollbar-none select-none"
      >
        <div className={itemClass}>
          <div className={cardClass}>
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
        </div>
        <div className={itemClass}>
          <div className={cardClass}>
            <MyRankingCard period={period} />
          </div>
        </div>
      </div>
      <CarouselIndicator currentPage={page} totalPages={2} />
    </div>
  );
}
