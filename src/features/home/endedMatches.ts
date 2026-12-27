export const ENDED_MATCHES_PATH = "/matches/ended";

export type EndedMatch = {
  id: string;
  dateLabel: string;
  courtName: string;
  courtImagePath: string | null;
  matchType: string;
  skillLevel: string;
  // 경기 종료 72시간 뒤 (ISO)
  resultDeadlineAt: string;
};

const MINUTE_MS = 60 * 1000;
// 임시: 빨간 배지 기준(분). 디자인 답변이 오면 바꾼다.
const URGENT_UNDER_MINUTES = 60;

export function remainingBadge(resultDeadlineAt: string, now: Date) {
  const remaining = Date.parse(resultDeadlineAt) - now.getTime();
  if (remaining <= 0) return null;

  const totalMinutes = Math.ceil(remaining / MINUTE_MS);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const duration = [hours && `${hours}시간`, minutes && `${minutes}분`]
    .filter(Boolean)
    .join(" ");
  const urgent = totalMinutes < URGENT_UNDER_MINUTES;

  return { label: urgent ? `${duration} 남음` : duration, urgent };
}
