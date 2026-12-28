import type {
  RecentConditions,
  SavedTimeRequest,
  SavedTimeResponse,
} from "@/apis/homeFilters";
import type { ActivityArea } from "@/apis/locations";
import type { MatchListParams, MatchType } from "@/apis/matches.types";
import type { RangeSliderValue } from "@/components/RangeSlider";
import { LAST_HOUR, MAX_NTRP, MIN_NTRP } from "@/features/match/conditions";

export const MAX_FILTER_DATES = 14;
export const MAX_FILTER_AREAS = 3;
export const MAX_SAVED_TIMES = 4;

export type ScheduleFilter = {
  dates: string[]; // 서울 기준 YYYY-MM-DD, 오름차순
  startHour: number;
  endHour: number;
};

export type TimeRange = Pick<ScheduleFilter, "startHour" | "endHour">;

export type SavedTime = TimeRange & { id: number };

export type ConditionFilter = {
  matchTypes: MatchType[];
  sameGenderOnly: boolean;
  ntrp: RangeSliderValue;
};

export type HomeFilters = {
  schedule: ScheduleFilter;
  areas: ActivityArea[];
  conditions: ConditionFilter;
  rankedOnly: boolean;
};

// 전체 범위(0~24시, 1.0~4.0+)는 조건을 걸지 않은 것으로 본다.
export const emptySchedule: ScheduleFilter = {
  dates: [],
  startHour: 0,
  endHour: LAST_HOUR,
};

export const emptyConditions: ConditionFilter = {
  matchTypes: [],
  sameGenderOnly: false,
  ntrp: [MIN_NTRP, MAX_NTRP],
};

export const emptyFilters: HomeFilters = {
  schedule: emptySchedule,
  areas: [],
  conditions: emptyConditions,
  rankedOnly: false,
};

export function isTimeFiltered({ startHour, endHour }: ScheduleFilter) {
  return startHour > 0 || endHour < LAST_HOUR;
}

export function isNtrpFiltered({ ntrp: [min, max] }: ConditionFilter) {
  return min > MIN_NTRP || max < MAX_NTRP;
}

// 선택할 수 있는 범위를 벗어난 날짜를 뺀다. 뺄 날짜가 없으면 그대로 돌려준다.
export function withinRange(
  schedule: ScheduleFilter,
  { min, max }: { min: string; max: string },
) {
  const dates = schedule.dates.filter((date) => date >= min && date <= max);
  return dates.length === schedule.dates.length
    ? schedule
    : { ...schedule, dates };
}

export function toggleDate(dates: string[], date: string) {
  if (dates.includes(date)) return dates.filter((item) => item !== date);
  if (dates.length >= MAX_FILTER_DATES) return dates;
  return [...dates, date].sort();
}

export function toggleMatchType(types: MatchType[], type: MatchType) {
  return types.includes(type)
    ? types.filter((item) => item !== type)
    : [...types, type];
}

// 칩에 붙는 숫자는 고른 날짜 수이고, 시간 범위를 좁혔으면 1을 더한다.
export function countSchedule(schedule: ScheduleFilter) {
  return schedule.dates.length + Number(isTimeFiltered(schedule));
}

// 동성만과 좁힌 실력 범위는 각각 1개로 센다.
export function countConditions(conditions: ConditionFilter) {
  return (
    conditions.matchTypes.length +
    Number(conditions.sameGenderOnly) +
    Number(isNtrpFiltered(conditions))
  );
}

// 전체 범위인 NTRP는 조건이 없는 것이므로 null로 저장한다.
export function toRecentConditions(
  conditions: ConditionFilter,
): RecentConditions {
  const [min, max] = conditions.ntrp;
  const filtered = isNtrpFiltered(conditions);
  return {
    matchTypes: conditions.matchTypes,
    sameGenderOnly: conditions.sameGenderOnly,
    minNtrp: filtered ? min : null,
    maxNtrp: filtered ? max : null,
  };
}

export function fromRecentConditions({
  matchTypes,
  sameGenderOnly,
  minNtrp,
  maxNtrp,
}: RecentConditions): ConditionFilter {
  return {
    matchTypes,
    sameGenderOnly,
    ntrp: [minNtrp ?? MIN_NTRP, maxNtrp ?? MAX_NTRP],
  };
}

export function toSavedTime({
  id,
  startTime,
  endTime,
}: SavedTimeResponse): SavedTime {
  return {
    id,
    startHour: Number(startTime.slice(0, 2)),
    endHour: Number(endTime.slice(0, 2)),
  };
}

export function toSavedTimeRequest({
  startHour,
  endHour,
}: TimeRange): SavedTimeRequest {
  return { startTime: formatHour(startHour), endTime: formatHour(endHour) };
}

// 목록 조회에 쓰는 값으로 바꾼다. 조건을 걸지 않은 항목은 넣지 않는다.
export function toMatchListParams({
  schedule,
  areas,
  conditions,
  rankedOnly,
}: HomeFilters): MatchListParams {
  const params: MatchListParams = {};
  if (schedule.dates.length > 0) params.dates = schedule.dates;
  if (isTimeFiltered(schedule)) {
    params.startTimeFrom = formatHour(schedule.startHour);
    params.startTimeTo = formatHour(schedule.endHour);
  }
  // 고른 순서만 다른 조건을 같은 조건으로 보도록 정렬한다.
  if (areas.length > 0) params.areaCodes = areas.map(({ id }) => id).sort();
  if (conditions.matchTypes.length > 0)
    params.matchTypes = [...conditions.matchTypes].sort();
  if (conditions.sameGenderOnly) params.sameGenderOnly = true;
  if (isNtrpFiltered(conditions))
    [params.minNtrp, params.maxNtrp] = conditions.ntrp;
  if (rankedOnly) params.rankedOnly = true;
  return params;
}

// 0 → "00:00", 24 → "24:00"
export function formatHour(hour: number) {
  return `${String(hour).padStart(2, "0")}:00`;
}

export function filterLabel(name: string, count: number) {
  return count > 0 ? `${name} ${count}` : name;
}
