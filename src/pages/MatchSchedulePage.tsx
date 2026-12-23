import { useState } from "react";
import { Link } from "react-router";
import { Badge } from "@/components/Badge";
import { Checkbox } from "@/components/Checkbox";
import { DaySelector } from "@/components/DaySelector";
import { FilterChip } from "@/components/FilterChip";
import { ScheduleMatchCard } from "@/components/match-schedule/ScheduleMatchCard";
import {
  HOST_MATCH_PREVIEW_PATH,
  type HostMatchPreviewSummary,
} from "@/features/host-match/form";
import { formatMatchStart } from "@/features/match-detail/format";
import {
  PENDING_STATUS_LABELS,
  SCHEDULE_PENDING_PATH,
  SCHEDULE_STATUS_FILTERS,
  formatSummaryStart,
  getPendingSummaryRows,
  matchesScheduleFilter,
  selectPendingApplications,
  type ScheduleMatch,
  type ScheduleStatusFilter,
} from "@/features/match-schedule/schedule";
import {
  mockPendingApplications,
  mockScheduleMatches,
} from "@/mocks/matchSchedule";

const mockWeekdays = ["월", "화", "수", "목", "금", "토", "일"];
const mockDays = mockWeekdays.map((weekday, index) => {
  const day = 23 + index;
  return {
    id: String(day),
    day,
    weekday,
    accessibleLabel: `11월 ${day}일 ${weekday}요일`,
    today: index === 0,
  };
});

const pendingApplications = selectPendingApplications(mockPendingApplications);
const summaryRows = getPendingSummaryRows(pendingApplications);

// 목 데이터의 startsAt이 한국 시간(+09:00) 문자열이라 날짜 부분을 그대로 씁니다.
const getDay = (match: ScheduleMatch) => Number(match.startsAt.slice(8, 10));

function ScheduleMatchItem({ match }: { match: ScheduleMatch }) {
  const confirmed = match.matchStatus === "CONFIRMED";
  const card = (
    <ScheduleMatchCard
      startsAt={match.startsAt}
      courtName={match.courtName}
      matchTypes={match.matchTypes}
      price={confirmed ? match.participationFee : undefined}
      badges={
        <>
          {!confirmed && (
            <Badge fitContent>
              모집중 {match.currentParticipantCount}/{match.capacity}
            </Badge>
          )}
          {match.daysUntil !== undefined && (
            <Badge variant={confirmed ? "blue" : "blue-inverse"} fitContent>
              D-{match.daysUntil}
            </Badge>
          )}
        </>
      }
    />
  );

  if (!match.isHost) return card;

  return (
    <Link
      to={HOST_MATCH_PREVIEW_PATH}
      state={
        {
          courtName: match.courtName,
          dateTimeLabel: formatMatchStart(match.startsAt),
          current: match.currentParticipantCount,
          capacity: match.capacity,
          status: confirmed ? "confirmed" : "recruiting",
        } satisfies HostMatchPreviewSummary
      }
      className="block rounded-(--radius-large) text-inherit no-underline"
    >
      {card}
    </Link>
  );
}

export default function MatchSchedulePage() {
  const [selectedDay, setSelectedDay] = useState("24");
  const [statusFilter, setStatusFilter] = useState<ScheduleStatusFilter>("ALL");
  const [hostOnly, setHostOnly] = useState(false);

  const matchingMatches = mockScheduleMatches.filter((match) =>
    matchesScheduleFilter(match, statusFilter, hostOnly),
  );
  const days = mockDays.map((option) => ({
    ...option,
    hasEvent: matchingMatches.some((match) => getDay(match) === option.day),
  }));
  const visibleDays = [...new Set(matchingMatches.map(getDay))]
    .filter((day) => day >= Number(selectedDay))
    .sort((a, b) => a - b);

  return (
    <div className="grid gap-(--spacing-gap-large) pt-5 pb-12">
      {summaryRows.length > 0 && (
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
        </section>
      )}
      <DaySelector
        monthLabel="2026년 11월"
        days={days}
        selectedId={selectedDay}
        onSelect={setSelectedDay}
        className={`shadow-[0_2px_15px_var(--gray-alpha-200)] ${summaryRows.length > 0 ? "mt-(--spacing-gap-medium)" : ""}`}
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
      <div className="grid gap-(--spacing-gap-large)">
        {visibleDays.length === 0 && (
          <p
            role="status"
            className="typography-body-medium m-0 py-6 text-center text-(color:--fg-neutral-tertiary)"
          >
            표시할 매치가 없어요.
          </p>
        )}
        {visibleDays.map((day) => (
          <section key={day}>
            <h2 className="typography-heading-bold m-0 py-(--spacing-padding-small) text-(color:--fg-neutral-secondary)">
              11월 {day}일
            </h2>
            <div className="grid gap-(--spacing-gap-small)">
              {matchingMatches
                .filter((match) => getDay(match) === day)
                .map((match) => (
                  <ScheduleMatchItem key={match.matchId} match={match} />
                ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
