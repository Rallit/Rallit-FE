const DAY_MS = 24 * 60 * 60 * 1000;
const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

// 목 일정이 지난 날짜가 되지 않도록 한국 시간의 오늘을 기준으로 만든다.
export function mockDateTime(daysFromToday: number, hour: number) {
  const date = new Date(Date.now() + KST_OFFSET_MS + daysFromToday * DAY_MS)
    .toISOString()
    .slice(0, 10);

  return `${date}T${String(hour).padStart(2, "0")}:00:00+09:00`;
}
