import type { ActivityArea } from "@/apis/locations";
import { LAST_HOUR } from "@/features/match/conditions";

export const MAX_FILTER_DATES = 14;
export const MAX_FILTER_AREAS = 3;

export type ScheduleFilter = {
  dates: string[]; // 서울 기준 YYYY-MM-DD, 오름차순
  startHour: number;
  endHour: number;
};

export type HomeFilters = {
  schedule: ScheduleFilter;
  areas: ActivityArea[];
};

// 0~24시 전체 범위는 시간 조건을 걸지 않은 것으로 본다.
export const emptySchedule: ScheduleFilter = {
  dates: [],
  startHour: 0,
  endHour: LAST_HOUR,
};

export const emptyFilters: HomeFilters = {
  schedule: emptySchedule,
  areas: [],
};

export function isTimeFiltered({ startHour, endHour }: ScheduleFilter) {
  return startHour > 0 || endHour < LAST_HOUR;
}

export function toggleDate(dates: string[], date: string) {
  if (dates.includes(date)) return dates.filter((item) => item !== date);
  if (dates.length >= MAX_FILTER_DATES) return dates;
  return [...dates, date].sort();
}

// 칩에 붙는 숫자는 고른 날짜 수이고, 시간 범위를 좁혔으면 1을 더한다.
export function countSchedule(schedule: ScheduleFilter) {
  return schedule.dates.length + Number(isTimeFiltered(schedule));
}

export function filterLabel(name: string, count: number) {
  return count > 0 ? `${name} ${count}` : name;
}
