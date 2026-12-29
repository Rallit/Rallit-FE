import type { PlayerProfile } from "@/apis/players.types";
import { matchTypeLabels } from "@/features/match-detail/format";
import { TIME_SLOT_LABELS } from "@/features/players/recommend";

const DAY_MS = 24 * 60 * 60 * 1000;
const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

export function formatRecentMatch(recentDate: string | null) {
  if (!recentDate) return "-";

  const today = Math.floor((Date.now() + KST_OFFSET_MS) / DAY_MS);
  const days = Math.max(0, today - Date.parse(recentDate) / DAY_MS);
  return days === 0 ? "오늘" : `${days}일 전`;
}

export function formatPreferredTimes(
  slots: PlayerProfile["preferredTimeSlots"],
) {
  if (slots.length === 0) return "-";
  if (slots.length === Object.keys(TIME_SLOT_LABELS).length)
    return "언제든 괜찮아요";

  const labels = slots.map((slot) => TIME_SLOT_LABELS[slot]).join(" · ");
  return `${labels}${labels.endsWith("전") ? "이" : "가"} 편해요`;
}

export function formatActivityAreas(areas: PlayerProfile["activityAreas"]) {
  if (areas.length === 0) return "-";
  return `${areas.map(({ name }) => name).join(" · ")}에서 활동해요`;
}

export function formatPreferredMatchTypes(
  types: PlayerProfile["preferredMatchTypes"],
) {
  if (types.length === 0) return "-";
  return `${types.map((type) => matchTypeLabels[type]).join(" · ")} 즐겨요`;
}
