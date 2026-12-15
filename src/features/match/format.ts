import { MAX_NTRP } from "./conditions";

const weekdayFormat = new Intl.DateTimeFormat("ko-KR", { weekday: "short" });

export function formatMatchDate(date: string, weekdaySeparator = "") {
  const selected = new Date(date + "T00:00:00");
  return `${selected.getMonth() + 1}.${selected.getDate()}${weekdaySeparator}(${weekdayFormat.format(selected)})`;
}

export function formatRequestedNtrp(value: number) {
  return value.toFixed(1) + (value === MAX_NTRP ? "+" : "");
}
