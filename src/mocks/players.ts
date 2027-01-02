import type { MatchListItem } from "@/apis/matches.types";
import type {
  FavoritePlayer,
  Player,
  PlayerFilter,
  PlayerListPage,
  PlayerProfile,
  RecentPlayer,
} from "@/apis/players.types";
import { mockMatchListPage } from "@/mocks/matches";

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

const today = new Date();
const lastMonth = new Date(Date.UTC(today.getFullYear(), today.getMonth() - 1))
  .toISOString()
  .slice(0, 7);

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

// 상태 한 줄의 다섯 가지 모습(연승, 상승, 하락, 순위, 순위 없음)을 모두 볼 수 있습니다.
const favoriteSeed: FavoritePlayer[] = (
  [
    ["하린", 1, 1, 4, 16, 80],
    ["민준", 2, -1, 1, 13, 80],
    ["예준", 3, 0, 1, 11, 75],
    ["지우", 4, 2, 0, 10, 75],
    ["주말마다 테니스 치는 사람", 15, null, 0, 4, 50],
    ["은구", null, null, 0, 0, null],
  ] as const
).map(([nickname, rank, rankChange, winStreak, points, winRate], index) => ({
  userId: 301 + index,
  nickname,
  profileImageUrl: null,
  rank,
  rankChange,
  winStreak,
  points,
  winRate,
}));

let mockFavoritePlayers = favoriteSeed;

export function getMockFavoritePlayers() {
  return mockFavoritePlayers;
}

export function setMockFavoritePlayer(userId: number, favorite: boolean) {
  const others = mockFavoritePlayers.filter(
    (player) => player.userId !== userId,
  );
  const { nickname, profileImageUrl } = findMockPlayer(userId);
  mockFavoritePlayers = favorite
    ? [
        ...others,
        {
          userId,
          nickname,
          profileImageUrl,
          rank: null,
          rankChange: null,
          winStreak: 0,
          points: 0,
          winRate: null,
        },
      ]
    : others;
}

function findMockPlayer(userId: number) {
  const player =
    [...mockRecentPlayers, ...mockPlayers].find(
      (candidate) => candidate.userId === userId,
    ) ?? mockPlayers[0];
  const favorite = favoriteSeed.find(
    (candidate) => candidate.userId === userId,
  );
  return { ...player, nickname: favorite?.nickname ?? player.nickname };
}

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

// 목 로그인 계정(userId 1)의 프로필입니다.
function createMockMyProfile(): PlayerProfile {
  // 서울 날짜 기준 8일 전입니다(+9시간).
  const eightDaysAgo = Date.now() - (8 * 24 - 9) * 60 * 60 * 1000;

  return {
    userId: 1,
    nickname: "테니스곰123",
    profileImageUrl: null,
    experienceYears: 3,
    ntrp: "2.0",
    activityAreas: [
      { code: "11440", name: "마포구" },
      { code: "11410", name: "서대문구" },
      { code: "11305", name: "강북구" },
    ],
    preferredTimeSlots: ["WEEKDAY_MORNING"],
    preferredMatchTypes: ["RALLY", "DOUBLES"],
    recentMatchDate: new Date(eightDaysAgo).toISOString().slice(0, 10),
    proposalAvailable: true,
    gender: "FEMALE",
    ageGroup: "TWENTIES",
    rankBadge: { month: lastMonth, rank: 12 },
    headToHead: null,
    favorite: false,
  };
}

export function createMockPlayerProfile(userId: number): PlayerProfile {
  if (userId === 1) return createMockMyProfile();
  const player = findMockPlayer(userId);
  // 배지와 나와의 전적이 없는 모습은 ID가 짝수인 회원에서 볼 수 있습니다.
  const hasRecord = userId % 2 === 1;

  return {
    proposalAvailable: true,
    ...player,
    userId,
    preferredMatchTypes: ["DOUBLES"],
    recentMatchDate: null,
    gender: "FEMALE",
    ageGroup: "TWENTIES",
    rankBadge: hasRecord ? { month: lastMonth, rank: 3 } : null,
    headToHead: hasRecord ? { myWins: 1, draws: 0, myLosses: 1 } : null,
    favorite: mockFavoritePlayers.some((player) => player.userId === userId),
  };
}

// 매치가 없는 화면도 볼 수 있게 "추천 플레이어 2"(userId 102)는 비워 둡니다.
export function createMockHostedMatches(userId: number): MatchListItem[] {
  return userId === 102 ? [] : mockMatchListPage.items;
}
