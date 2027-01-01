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
  losses: number;
  points: number;
};

export type Rankings = {
  players: { items: RankingPlayer[] };
  // 내 바로 위 회원, 나, 바로 아래 회원입니다. 내 순위가 없으면 비어 있습니다.
  nearMe: RankingPlayer[];
};
