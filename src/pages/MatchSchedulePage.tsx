import { useState } from "react";
import { Link } from "react-router";
import { Badge } from "@/components/Badge";
import { Checkbox } from "@/components/Checkbox";
import { DaySelector } from "@/components/DaySelector";
import { FilterChip } from "@/components/FilterChip";
import { MatchListSkeleton } from "@/components/home/MatchListSkeleton";
import { MatchLoadError } from "@/components/home/MatchLoadError";
import { ScheduleMatchCard } from "@/components/match-schedule/ScheduleMatchCard";
import { getApplicationDetailPath } from "@/features/match-schedule/applicationDetail";
import { getHostMatchPath } from "@/features/match-schedule/hostMatch";
import {
  PENDING_STATUS_LABELS,
  SCHEDULE_PENDING_PATH,
  SCHEDULE_STATUS_FILTERS,
  formatSummaryStart,
  getDateKeys,
  getDaysBetween,
  getPendingSummaryRows,
  matchesScheduleFilter,
  parseDateKey,
  toDateKey,
  type ScheduleMatch,
  type ScheduleStatusFilter,
} from "@/features/match-schedule/schedule";
import { useMatchSchedule } from "@/hooks/useMatchSchedule";
import { useReservableDateRange } from "@/hooks/useReservableDateRange";

function ScheduleMatchItem({
  match,
  today,
}: {
  match: ScheduleMatch;
  today: string;
}) {
  const daysUntil = getDaysBetween(today, toDateKey(match.startsAt));
  const card = <ScheduleMatchCard match={{ ...match, daysUntil }} />;

  // 내가 연 매치는 매치 관리로, 참가 확정된 매치는 신청 상세로 간다.
  const path = match.isHost
    ? getHostMatchPath(match.matchId)
    : match.applicationId && getApplicationDetailPath(match.applicationId);
  if (!path) return card;

  return (
    <Link
      to={path}
      className="block rounded-(--radius-large) text-inherit no-underline"
    >
      {card}
    </Link>
  );
}

export default function MatchSchedulePage() {
  // 매치는 오늘부터 14일 뒤까지만 열 수 있어 달력도 같은 범위를 쓴다.
  const { min: today, max: lastDay } = useReservableDateRange();
  const { state, retry } = useMatchSchedule(today);
  const [pickedDate, setPickedDate] = useState(today);
  // 고른 날짜가 자정을 지나 과거가 되면 오늘을 선택한다.
  const selectedDate = pickedDate < today ? today : pickedDate;
  const [statusFilter, setStatusFilter] = useState<ScheduleStatusFilter>("ALL");
  const [hostOnly, setHostOnly] = useState(false);

  const matches = state.status === "success" ? state.data.matches : [];
  const pendingApplications =
    state.status === "success" ? state.data.pendingApplications : [];
  const summaryRows = getPendingSummaryRows(pendingApplications);
  // 끝난 신청만 남아도 전체보기로 갈 수 있도록 0건에도 요약 카드를 보여 준다.
  const showSummary = state.status === "success";

  const matchingMatches = matches.filter((match) =>
    matchesScheduleFilter(match, statusFilter, hostOnly),
  );
  const days = getDateKeys(today, lastDay).map((date) => {
    const { month, day, weekday } = parseDateKey(date);
    return {
      id: date,
      day,
      weekday,
      accessibleLabel: `${month}월 ${day}일 ${weekday}요일`,
      today: date === today,
      hasEvent: matchingMatches.some(
        (match) => toDateKey(match.startsAt) === date,
      ),
    };
  });
  const visibleDates = [
    ...new Set(matchingMatches.map((match) => toDateKey(match.startsAt))),
  ].filter((date) => date >= selectedDate);
  const selected = parseDateKey(selectedDate);

  return (
    <div className="grid gap-(--spacing-gap-large) pt-5 pb-12">
      {showSummary && (
        <section
          aria-label="참여 대기"
          className="box-border rounded-(--radius-large) bg-(--bg-neutral-default) px-(--spacing-padding-large) py-(--spacing-padding-medium)"
        >
          <div className="flex items-center justify-between gap-(--spacing-gap-small)">
            <h2 className="typography-headline-bold m-0">
              참여 대기 {pendingApplications.length}
            </h2>
            <Link
              to={SCHEDULE_PENDING_PATH}
              className="typography-label-r-medium inline-flex h-11 min-w-11 items-center justify-center text-(color:--fg-neutral-secondary) no-underline"
            >
              전체보기
            </Link>
          </div>
          {summaryRows.length === 0 ? (
            <p className="typography-body-regular m-0 flex min-h-[84px] items-center justify-center text-center text-(color:--fg-neutral-tertiary)">
              참여 대기 중인 신청이 없어요.
            </p>
          ) : (
            <ul className="m-0 grid list-none p-0">
              {summaryRows.map((application) => (
                <li
                  key={application.applicationId}
                  className="flex items-center justify-between gap-(--spacing-gap-small) py-(--spacing-padding-small)"
                >
                  <div className="flex shrink-0 items-center gap-(--spacing-gap-small)">
                    <Badge variant="neutral" fitContent>
                      {PENDING_STATUS_LABELS[application.applicationStatus]}
                    </Badge>
                    <span className="typography-label-l-medium">
                      {formatSummaryStart(application.startsAt)}
                    </span>
                  </div>
                  <span className="typography-label-r-medium min-w-0 truncate text-(color:--fg-neutral-tertiary)">
                    {application.courtName}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
      <DaySelector
        monthLabel={`${selected.year}년 ${selected.month}월`}
        days={days}
        selectedId={selectedDate}
        onSelect={setPickedDate}
        className={`shadow-[0_2px_15px_var(--gray-alpha-200)] ${showSummary ? "mt-(--spacing-gap-medium)" : ""}`}
      />
      <div className="flex flex-wrap items-center justify-between gap-(--spacing-gap-small)">
        <div className="flex gap-(--spacing-gap-micro)">
          {SCHEDULE_STATUS_FILTERS.map(({ value, label }) => (
            <FilterChip
              key={value}
              label={label}
              selected={statusFilter === value}
              onClick={() => setStatusFilter(value)}
            />
          ))}
        </div>
        <label className="typography-label-r-medium flex cursor-pointer items-center gap-(--spacing-gap-micro) text-(color:--fg-neutral-secondary)">
          <Checkbox
            checked={hostOnly}
            onChange={(event) => setHostOnly(event.currentTarget.checked)}
          />
          호스트
        </label>
      </div>
      {state.status === "loading" && (
        <MatchListSkeleton label="일정을 불러오는 중이에요." />
      )}
      {state.status === "error" && (
        <MatchLoadError message="일정을 불러오지 못했어요." onRetry={retry} />
      )}
      {state.status === "success" && (
        <div className="grid gap-(--spacing-gap-large)">
          {visibleDates.length === 0 && (
            <p
              role="status"
              className="typography-body-medium m-0 py-6 text-center text-(color:--fg-neutral-tertiary)"
            >
              표시할 매치가 없어요.
            </p>
          )}
          {visibleDates.map((date) => {
            const { month, day } = parseDateKey(date);
            return (
              <section key={date}>
                <h2 className="typography-heading-bold m-0 py-(--spacing-padding-small) text-(color:--fg-neutral-secondary)">
                  {month}월 {day}일
                </h2>
                <div className="grid gap-(--spacing-gap-small)">
                  {matchingMatches
                    .filter((match) => toDateKey(match.startsAt) === date)
                    .map((match) => (
                      <ScheduleMatchItem
                        key={match.matchId}
                        match={match}
                        today={today}
                      />
                    ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
