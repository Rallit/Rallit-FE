import type { OnboardingProfile } from "@/apis/onboarding.types";
import type { Player, PlayerFilter } from "@/apis/players.types";

export type RecommendChip = "area" | "time" | "ntrp";

type MyProfile = OnboardingProfile | null | undefined;

const MIN_NTRP = 1;
const MAX_NTRP = 4;
const NTRP_RANGE = 0.5;

export const TIME_SLOT_LABELS: Record<
  Player["preferredTimeSlots"][number],
  string
> = {
  WEEKDAY_MORNING: "평일 오전",
  WEEKDAY_AFTERNOON: "평일 오후",
  WEEKEND_MORNING: "주말 오전",
  WEEKEND_AFTERNOON: "주말 오후",
};

export function createPlayerFilter(
  chips: readonly RecommendChip[],
  profile: MyProfile,
): PlayerFilter {
  if (!profile) return {};

  const filter: PlayerFilter = {};
  if (chips.includes("area")) filter.areaCodes = profile.activityAreaCodes;
  if (chips.includes("time")) filter.timeSlots = profile.preferredTimeSlots;
  if (chips.includes("ntrp")) {
    // "4.0+"는 숫자 4로 바꿉니다. 서버는 1.0~4.0만 받습니다.
    const ntrp = Number.parseFloat(profile.ntrp);
    filter.minNtrp = Math.max(MIN_NTRP, ntrp - NTRP_RANGE);
    filter.maxNtrp = Math.min(MAX_NTRP, ntrp + NTRP_RANGE);
  }
  return filter;
}

// 나와 겹치는 조건을 하나만 보여 줍니다. 지역이 시간보다 먼저입니다.
export function getPlayerBadge(player: Player, profile: MyProfile) {
  if (!profile) return undefined;

  const area = player.activityAreas.find(({ code }) =>
    profile.activityAreaCodes.includes(code),
  );
  if (area) return area.name;

  const slots = player.preferredTimeSlots.filter((slot) =>
    profile.preferredTimeSlots.includes(slot),
  );
  if (slots.length === 0) return undefined;
  return slots.length === 1 ? TIME_SLOT_LABELS[slots[0]] : "시간 맞음";
}
