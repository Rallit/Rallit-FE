import type {
  Player,
  PlayerFilter,
  PlayerListPage,
  PlayerProfile,
  RecentPlayer,
} from "@/apis/players.types";

const PAGE_SIZE = 6;

const areas = [
  { code: "11650", name: "서초구" },
  { code: "11680", name: "강남구" },
  { code: "11440", name: "마포구" },
];
const ntrps: Player["ntrp"][] = ["1.0", "2.0", "2.5", "3.0", "3.5", "4.0+"];
const timeSlots: Player["preferredTimeSlots"] = [
  "WEEKDAY_MORNING",
  "WEEKDAY_AFTERNOON",
  "WEEKEND_MORNING",
  "WEEKEND_AFTERNOON",
];

const mockPlayers = Array.from({ length: 14 }, (_, index): Player => ({
  userId: 101 + index,
  nickname: `추천 플레이어 ${index + 1}`,
  profileImageUrl: null,
  experienceYears: index % 5,
  ntrp: ntrps[index % ntrps.length],
  activityAreas: [areas[index % areas.length]],
  preferredTimeSlots: [timeSlots[index % timeSlots.length]],
}));

export const mockRecentPlayers: RecentPlayer[] = [
  { ...mockPlayers[0], userId: 11, nickname: "은구", proposalAvailable: true },
  {
    ...mockPlayers[3],
    userId: 12,
    nickname: "주말마다 테니스 치는 사람",
    proposalAvailable: false,
  },
  {
    ...mockPlayers[4],
    userId: 13,
    nickname: "백핸드연습",
    proposalAvailable: true,
  },
];

export function createMockPlayerPage(
  filter: PlayerFilter,
  page: number,
): PlayerListPage {
  const { minNtrp = 1, maxNtrp = 4, areaCodes, timeSlots } = filter;
  const matched = mockPlayers.filter((player) => {
    const ntrp = Number.parseFloat(player.ntrp);
    return (
      ntrp >= minNtrp &&
      ntrp <= maxNtrp &&
      (!areaCodes?.length ||
        player.activityAreas.some(({ code }) => areaCodes.includes(code))) &&
      (!timeSlots?.length ||
        player.preferredTimeSlots.some((slot) => timeSlots.includes(slot)))
    );
  });
  const start = page * PAGE_SIZE;

  return {
    items: matched.slice(start, start + PAGE_SIZE),
    page,
    size: PAGE_SIZE,
    hasNext: start + PAGE_SIZE < matched.length,
    totalElements: matched.length,
  };
}

export function createMockPlayerProfile(userId: number): PlayerProfile {
  const player =
    [...mockRecentPlayers, ...mockPlayers].find(
      (candidate) => candidate.userId === userId,
    ) ?? mockPlayers[0];

  return {
    proposalAvailable: true,
    ...player,
    userId,
    gender: "FEMALE",
    ageGroup: "TWENTIES",
  };
}
