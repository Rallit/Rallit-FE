import type {
  PlayerRanking,
  PreviousRanking,
  RankingPeriod,
  RankingPlayer,
  RankingSort,
  Rankings,
} from "@/apis/rankings.types";

// 목 로그인 회원(apis/auth.mock.ts)의 ID입니다.
const MY_ID = 1;

// 월간과 주간에서 같은 회원은 ID도 같게, 월간 순서로 정합니다.
const playerIdOf = (nickname: string) =>
  nickname === "나"
    ? MY_ID
    : 201 + entries.MONTH.findIndex(([name]) => name === nickname);

type Entry = [
  nickname: string,
  ntrp: RankingPlayer["ntrp"],
  wins: number,
  losses: number,
  points: number,
  rankChange: number | null,
];

// 월간은 내가 12위라 생략 선이, 주간은 2위라 이어지는 모습이 보입니다. 동점은 월간 참여순에서 보입니다.
const entries: Record<RankingPeriod, Entry[]> = {
  MONTH: [
    ["하린", "3.5", 4, 1, 16, 1],
    ["민준", "3.0", 4, 1, 13, -1],
    ["예준", "3.0", 3, 1, 11, 0],
    ["지우", "2.5", 3, 1, 10, 2],
    ["도윤", "4.0+", 3, 2, 10, 0],
    ["수아", "3.0", 3, 1, 10, -2],
    ["하준", "3.5", 3, 2, 10, 0],
    ["서윤", "2.0", 3, 1, 10, 1],
    ["지호", "3.0", 3, 2, 10, 0],
    ["시우", "2.5", 3, 2, 10, -1],
    ["서아", "2.5", 3, 0, 9, 1],
    ["나", "3.0", 2, 1, 7, 3],
    ["현우", "3.0", 2, 0, 6, -2],
  ],
  WEEK: [
    ["하린", "3.5", 2, 0, 9, 0],
    ["나", "3.0", 2, 0, 8, 1],
    ["민준", "3.0", 1, 0, 5, -1],
    ["예준", "3.0", 1, 1, 3, null],
  ],
};

function rankPlayers(
  period: RankingPeriod,
  sort: RankingSort,
): RankingPlayer[] {
  const players = entries[period].map(
    ([nickname, ntrp, wins, losses, points, rankChange]) => ({
      userId: playerIdOf(nickname),
      nickname,
      profileImageUrl: null,
      ntrp,
      wins,
      draws: 0,
      losses,
      points,
      rankChange,
    }),
  );
  const amountOf = (player: (typeof players)[number]) =>
    sort === "MATCHES" ? player.wins + player.losses : player.points;
  players.sort((a, b) => amountOf(b) - amountOf(a) || b.points - a.points);

  // 서버처럼 점수나 경기 수가 같으면 순위도 같게 매깁니다.
  return players.map((player) => ({
    ...player,
    rank:
      players.findIndex((other) => amountOf(other) === amountOf(player)) + 1,
  }));
}

export function createMockRankings(
  period: RankingPeriod,
  sort: RankingSort,
): Rankings {
  const ranked = rankPlayers(period, sort);
  const mine = ranked.findIndex((player) => player.userId === MY_ID);

  return {
    remainingDays: 3,
    players: { items: ranked.slice(0, 4) },
    nearMe: mine < 0 ? [] : ranked.slice(Math.max(0, mine - 1), mine + 2),
  };
}

// 순위표에 없는 회원은 이번 기간에 참여하지 않은 모습입니다.
export function createMockPlayerRanking(
  userId: number | "me",
  period: RankingPeriod,
): PlayerRanking {
  const ranked = rankPlayers(period, "POINTS");
  const targetId = userId === "me" ? MY_ID : userId;
  const index = ranked.findIndex((player) => player.userId === targetId);
  if (index < 0) {
    return {
      rank: null,
      rankChange: null,
      points: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      winRate: null,
      matchCount: 0,
      pointsToNextRank: null,
    };
  }
  const { rank, rankChange, points, wins, draws, losses } = ranked[index];

  return {
    rank,
    rankChange,
    points,
    wins,
    draws,
    losses,
    winRate: Math.round((wins / (wins + losses)) * 100),
    matchCount: wins + losses,
    pointsToNextRank: index === 0 ? null : ranked[index - 1].points - points,
  };
}

export const mockLastWeekRanking: PreviousRanking = {
  winner: { nickname: "하린", points: 16 },
  me: { rank: 12, points: 7 },
};
