import type { Player } from "@/apis/players.types";

export type RankingPeriod = "WEEK" | "MONTH";
export type RankingSort = "POINTS" | "MATCHES";

export type RankingPlayer = {
  rank: number;
  // 오늘 0시 순위와의 차이입니다. 그때 순위가 없었으면 null입니다.
  rankChange: number | null;
  userId: number;
  nickname: string;
  profileImageUrl: string | null;
  ntrp: Player["ntrp"];
  wins: number;
  draws: number;
  losses: number;
  points: number;
};

export type Rankings = {
  // 기간의 마지막 날까지 남은 날입니다. 마지막 날은 0입니다.
  remainingDays: number;
  players: { items: RankingPlayer[] };
  // 내 바로 위 회원, 나, 바로 아래 회원입니다. 내 순위가 없으면 비어 있습니다.
  nearMe: RankingPlayer[];
};

export type PlayerRanking = {
  // 이 기간에 확정된 랭킹 매치가 없으면 null(미참여)입니다.
  rank: number | null;
  rankChange: number | null;
  points: number;
  wins: number;
  draws: number;
  losses: number;
  // 승과 패가 없으면 null입니다.
  winRate: number | null;
  matchCount: number;
  // 1위이거나 순위가 없으면 null입니다.
  pointsToNextRank: number | null;
};

export type PreviousRanking = {
  winner: { nickname: string; points: number } | null;
  me: { rank: number; points: number } | null;
};
