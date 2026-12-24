import { useEffect, useId, useRef, useState } from "react";
import filterIcon from "../../assets/icons/filter.svg";
import type { MatchListParams } from "@/apis/matches.types";
import { ActionButton } from "@/components/ActionButton";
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
  type ConditionFilter,
  type SavedTime,
} from "@/features/home/filters";
import type { HomeMatch } from "@/features/home/matches";
import { useMatchList } from "@/hooks/useMatchList";

// #124에서 목록 조회에 연결하기 전까지 운영 환경에서는 필터를 열 수 없다.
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
  // 저장 API를 연결하기 전까지는 화면에만 두어서, 새로고침하면 사라진다.
  const [recentConditions, setRecentConditions] =
    useState<ConditionFilter | null>(null);
  const [savedTimes, setSavedTimes] = useState<SavedTime[]>([]);
  const [favoriteAreaIds, setFavoriteAreaIds] = useState<string[]>([]);
  const [openSheet, setOpenSheet] = useState<"schedule" | "conditions" | null>(
    null,
  );
  const scheduleCount = countSchedule(filters.schedule);
  const areaCount = filters.areas.length;
  const conditionCount = countConditions(filters.conditions);
  const [sortOpen, setSortOpen] = useState(false);
  const { matches, status, hasNext, loadPage, refresh } = useMatchList(
    suppliedMatches,
    sort,
  );
  const sentinel = useRef<HTMLDivElement>(null);
  const autoLoad = status === "success" && hasNext;
  const outOfRange = status === "outOfRange";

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
              ids: favoriteAreaIds,
              onToggle: (id) =>
                setFavoriteAreaIds((ids) =>
                  ids.includes(id)
                    ? ids.filter((item) => item !== id)
                    : [...ids, id],
                ),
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
            }}
          />
          <FilterChip label="랭킹매치" disabled className={disabledChipStyle} />
        </div>
        <ScheduleFilterSheet
          id={scheduleSheetId}
          open={openSheet === "schedule"}
          value={filters.schedule}
          savedTimes={savedTimes}
          onSaveTime={(time) => setSavedTimes((times) => [...times, time])}
          onRemoveTime={(time) =>
            setSavedTimes((times) => times.filter((item) => item !== time))
          }
          onApply={(schedule) => setFilters({ ...filters, schedule })}
          onDismiss={() => setOpenSheet(null)}
        />
        <ConditionFilterSheet
          id={conditionSheetId}
          open={openSheet === "conditions"}
          value={filters.conditions}
          recentValue={recentConditions}
          onApply={(conditions) => {
            setFilters({ ...filters, conditions });
            // 아무것도 고르지 않고 적용하면 이전 설정을 남겨 둔다.
            if (countConditions(conditions) > 0) {
              setRecentConditions(conditions);
            }
          }}
          onDismiss={() => setOpenSheet(null)}
        />
      </div>
      {matches === undefined ? (
        <p
          role="status"
          className="typography-body-regular m-0 py-6 text-center text-(color:--fg-neutral-tertiary)"
        >
          매치를 불러오는 중이에요.
        </p>
      ) : matches === null ? (
        <div className="flex flex-col items-center gap-(--spacing-gap-small) py-6">
          <p
            role="alert"
            className="typography-body-regular m-0 text-center text-(color:--fg-neutral-tertiary)"
          >
            매치를 불러오지 못했어요.
          </p>
          <ActionButton variant="tertiary" size="S" onClick={loadPage}>
            다시 시도
          </ActionButton>
        </div>
      ) : matches.length === 0 && !hasNext ? (
        <p className="typography-body-regular m-0 py-6 text-center text-(color:--fg-neutral-tertiary)">
          조건에 맞는 매치가 없어요
        </p>
      ) : (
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
      {autoLoad && <div ref={sentinel} aria-hidden="true" className="h-px" />}
      {hasNext && status === "loading" && (
        <p
          role="status"
          className="typography-label-r-medium m-0 py-(--spacing-padding-small) text-center text-(color:--fg-neutral-tertiary)"
        >
          불러오는 중…
        </p>
      )}
      {hasNext && (status === "error" || outOfRange) && (
        <div className="flex flex-col items-center gap-(--spacing-gap-small)">
          <p
            role="alert"
            className="typography-body-regular m-0 text-center text-(color:--fg-neutral-tertiary)"
          >
            {outOfRange
              ? "목록을 더 불러올 수 없어요. 새로고침해 주세요."
              : "매치를 더 불러오지 못했어요."}
          </p>
          <ActionButton
            variant="tertiary"
            size="S"
            onClick={outOfRange ? refresh : loadPage}
          >
            {outOfRange ? "목록 새로고침" : "다시 시도"}
          </ActionButton>
        </div>
      )}
    </section>
  );
}
