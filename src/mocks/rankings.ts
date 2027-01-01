import type {
  RankingPeriod,
  RankingPlayer,
  RankingSort,
  Rankings,
} from "@/apis/rankings.types";

// 목 로그인 회원(apis/auth.mock.ts)의 ID입니다.
const MY_ID = 1;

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

export function createMockRankings(
  period: RankingPeriod,
  sort: RankingSort,
): Rankings {
  const players = entries[period].map(
    ([nickname, ntrp, wins, losses, points, rankChange], index) => ({
      userId: nickname === "나" ? MY_ID : 201 + index,
      nickname,
      profileImageUrl: null,
      ntrp,
      wins,
      losses,
      points,
      rankChange,
    }),
  );
  const amountOf = (player: (typeof players)[number]) =>
    sort === "MATCHES" ? player.wins + player.losses : player.points;
  players.sort((a, b) => amountOf(b) - amountOf(a) || b.points - a.points);

  // 서버처럼 점수나 경기 수가 같으면 순위도 같게 매깁니다.
  const ranked = players.map((player) => ({
    ...player,
    rank:
      players.findIndex((other) => amountOf(other) === amountOf(player)) + 1,
  }));
  const mine = ranked.findIndex((player) => player.userId === MY_ID);

  return {
    players: { items: ranked.slice(0, 4) },
    nearMe: mine < 0 ? [] : ranked.slice(Math.max(0, mine - 1), mine + 2),
  };
}
