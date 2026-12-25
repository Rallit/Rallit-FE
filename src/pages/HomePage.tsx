import { useEffect, useId, useRef, useState } from "react";
import filterIcon from "../../assets/icons/filter.svg";
import type { MatchListParams } from "@/apis/matches.types";
import { ActivityAreaPicker } from "@/components/ActivityAreaPicker";
import { DropdownMenu } from "@/components/DropdownMenu";
import { FilterChip } from "@/components/FilterChip";
import { IconButton } from "@/components/IconButton";
import { MatchCard } from "@/components/MatchCard";
import { ConditionFilterSheet } from "@/components/home/ConditionFilterSheet";
import { ScheduleFilterSheet } from "@/components/home/ScheduleFilterSheet";
import {
  MAX_FILTER_AREAS,
  countConditions,
  countSchedule,
  emptyFilters,
  filterLabel,
  toMatchListParams,
  withinRange,
} from "@/features/home/filters";
import { MatchListSkeleton } from "@/components/home/MatchListSkeleton";
import { MatchLoadError } from "@/components/home/MatchLoadError";
import type { HomeMatch } from "@/features/home/matches";
import { useFavoriteAreas } from "@/hooks/useFavoriteAreas";
import { useMatchList } from "@/hooks/useMatchList";
import { useRecentConditions } from "@/hooks/useRecentConditions";
import { useReservableDateRange } from "@/hooks/useReservableDateRange";
import { useSavedTimes } from "@/hooks/useSavedTimes";

// #124의 저장 API 연동까지 마치기 전에는 운영 환경에서 필터를 열 수 없다.
const filtersEnabled = import.meta.env.DEV;
const disabledChipStyle = "disabled:bg-(--bg-state-disabled)";

type HomePageProps = {
  matches?: readonly HomeMatch[];
};

type MatchSort = NonNullable<MatchListParams["sort"]>;

const sortLabels: Record<MatchSort, string> = {
  RECOMMENDED: "추천순",
  EARLIEST: "가장 빠른 매치순",
};

export default function HomePage({ matches: suppliedMatches }: HomePageProps) {
  const [sort, setSort] = useState<MatchSort>("RECOMMENDED");
  const scheduleSheetId = useId();
  const conditionSheetId = useId();
  const [filters, setFilters] = useState(emptyFilters);
  const recentConditions = useRecentConditions();
  const savedTimes = useSavedTimes();
  // 시간 탭을 본 뒤에 닫았을 때만 저장, 삭제 실패 안내를 지운다.
  const sawTimeTab = useRef(false);
  const favoriteAreas = useFavoriteAreas();
  const [openSheet, setOpenSheet] = useState<"schedule" | "conditions" | null>(
    null,
  );
  const range = useReservableDateRange();
  // 적용값은 그대로 두고, 읽을 때 지난 날짜를 뺀다.
  const schedule = withinRange(filters.schedule, range);
  const scheduleCount = countSchedule(schedule);
  const areaCount = filters.areas.length;
  const conditionCount = countConditions(filters.conditions);
  const [sortOpen, setSortOpen] = useState(false);
  const { matches, status, hasNext, loadPage, refresh } = useMatchList(
    suppliedMatches,
    { sort, ...toMatchListParams({ ...filters, schedule }) },
  );
  const sentinel = useRef<HTMLDivElement>(null);
  const autoLoad = status === "success" && hasNext;

  useEffect(() => {
    const target = sentinel.current;
    if (!autoLoad || !target) return;

    const desktop = window.matchMedia("(width > 480px)");
    let observer: IntersectionObserver;

    const observe = () => {
      observer?.disconnect();
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) loadPage();
        },
        {
          root: desktop.matches ? target.closest(".page-layout") : null,
          rootMargin: "0px 0px 200px 0px",
        },
      );
      observer.observe(target);
    };

    observe();
    desktop.addEventListener("change", observe);
    return () => {
      desktop.removeEventListener("change", observe);
      observer.disconnect();
    };
  }, [autoLoad, loadPage]);

  return (
    <section
      aria-labelledby="match-list-title"
      className="flex flex-col gap-(--spacing-gap-medium) pt-4 pb-20"
    >
      <div className="flex flex-col gap-(--spacing-gap-small)">
        <h2
          id="match-list-title"
          className="typography-heading-bold m-0 text-(color:--fg-neutral-default)"
        >
          매치 찾기
        </h2>
        <div
          role="group"
          aria-label="매치 정렬 및 필터"
          className="flex flex-wrap items-center gap-(--spacing-gap-micro)"
        >
          <div className="relative">
            <IconButton
              aria-label={`매치 정렬, ${sortLabels[sort]}`}
              aria-haspopup="menu"
              aria-expanded={sortOpen}
              icon={filterIcon}
              size="small"
              onClick={(event) => {
                event.currentTarget.focus();
                setSortOpen((open) => !open);
              }}
              className="size-9! rounded-(--radius-full) inset-ring inset-ring-(--border-neutral-default) enabled:bg-(--bg-neutral-default)"
            />
            <DropdownMenu
              label="매치 정렬"
              open={sortOpen}
              onClose={() => setSortOpen(false)}
              className="top-full left-0 mt-1.5"
              items={(Object.keys(sortLabels) as MatchSort[]).map((value) => ({
                label: sortLabels[value],
                selected: sort === value,
                onSelect: () => setSort(value),
              }))}
            />
          </div>
          <FilterChip
            label={filterLabel("일시", scheduleCount)}
            selected={scheduleCount > 0}
            disabled={!filtersEnabled}
            className={disabledChipStyle}
            aria-haspopup="dialog"
            aria-controls={scheduleSheetId}
            aria-expanded={openSheet === "schedule"}
            onClick={(event) => {
              // 시트를 닫았을 때 포커스가 칩으로 돌아오도록 먼저 포커스를 준다.
              event.currentTarget.focus();
              setOpenSheet("schedule");
              void savedTimes.load();
            }}
          />
          <ActivityAreaPicker
            chip={{
              label: filterLabel("지역", areaCount),
              selected: areaCount > 0,
              disabled: !filtersEnabled,
              className: disabledChipStyle,
            }}
            title="주 활동지역"
            maxAreas={MAX_FILTER_AREAS}
            backdrop="overlay"
            confirmLabel="적용하기"
            allowEmpty
            favorites={{
              ids: favoriteAreas.ids,
              status: favoriteAreas.status,
              message: favoriteAreas.message,
              onToggle: favoriteAreas.toggle,
              onOpen: () => void favoriteAreas.load(),
              onClose: favoriteAreas.clearChangeError,
              onRetry: () => void favoriteAreas.load(),
            }}
            value={filters.areas}
            onChange={(areas) => setFilters({ ...filters, areas })}
          />
          <FilterChip
            label={filterLabel("조건", conditionCount)}
            selected={conditionCount > 0}
            disabled={!filtersEnabled}
            className={disabledChipStyle}
            aria-haspopup="dialog"
            aria-controls={conditionSheetId}
            aria-expanded={openSheet === "conditions"}
            onClick={(event) => {
              event.currentTarget.focus();
              setOpenSheet("conditions");
              void recentConditions.load();
            }}
          />
          <FilterChip label="랭킹매치" disabled className={disabledChipStyle} />
        </div>
        <ScheduleFilterSheet
          id={scheduleSheetId}
          open={openSheet === "schedule"}
          value={schedule}
          savedTimes={savedTimes.times}
          savedTimesBusy={savedTimes.busy}
          savedTimesMessage={savedTimes.message}
          onSaveTime={(time) => void savedTimes.save(time)}
          onRemoveTime={(time) => void savedTimes.remove(time)}
          onOpenTimeTab={() => {
            sawTimeTab.current = true;
          }}
          onApply={(next) => setFilters({ ...filters, schedule: next })}
          onDismiss={() => {
            if (sawTimeTab.current) savedTimes.clearChangeError();
            sawTimeTab.current = false;
            setOpenSheet(null);
          }}
        />
        <ConditionFilterSheet
          id={conditionSheetId}
          open={openSheet === "conditions"}
          value={filters.conditions}
          recentValue={recentConditions.value}
          recentMessage={recentConditions.message}
          onApply={(conditions) => {
            setFilters({ ...filters, conditions });
            recentConditions.save(conditions);
          }}
          onDismiss={() => {
            recentConditions.clearSaveError();
            setOpenSheet(null);
          }}
        />
      </div>
      {matches === undefined ? (
        <MatchListSkeleton label="매치를 불러오는 중이에요." />
      ) : matches === null ? (
        <div className="flex h-45 flex-col justify-center">
          <MatchLoadError onRetry={loadPage} />
        </div>
      ) : matches.length === 0 && !hasNext ? (
        <p className="typography-body-regular m-0 py-6 text-center text-(color:--fg-neutral-tertiary)">
          조건에 맞는 매치가 없어요
        </p>
      ) : (
        <div className="flex flex-col gap-(--spacing-gap-small)">
          {matches.length > 0 && (
            <ul className="m-0 flex list-none flex-col gap-(--spacing-gap-small) p-0">
              {matches.map(({ id, ...card }) => (
                <li key={id}>
                  <MatchCard
                    variant="home-list"
                    href={`/matches/${id}`}
                    {...card}
                  />
                </li>
              ))}
            </ul>
          )}
          {hasNext && status === "loading" && (
            <MatchListSkeleton label="매치를 더 불러오는 중이에요." />
          )}
          {hasNext && status === "error" && (
            <MatchLoadError onRetry={loadPage} />
          )}
          {hasNext && status === "outOfRange" && (
            <MatchLoadError
              message="목록을 더 불러올 수 없어요. 새로고침해 주세요."
              actionLabel="목록 새로고침"
              onRetry={refresh}
            />
          )}
        </div>
      )}
      {autoLoad && <div ref={sentinel} aria-hidden="true" className="h-px" />}
    </section>
  );
}
