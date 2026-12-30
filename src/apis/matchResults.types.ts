import type { MatchType } from "@/apis/matches.types";

// 결과 API가 아직 없어 프론트에서 정한 임시 형식이다.
export type MatchResultStatus = "OPEN" | "CONFIRMED" | "VOIDED";

export type MatchParticipant = {
  userId: number;
  nickname: string;
  profileImageUrl: string | null;
};

export type MatchGameSide = { userIds: number[]; score: number | null };

export type MatchGameInput = {
  winner: MatchGameSide;
  loser: MatchGameSide;
  retiredUserIds: number[];
};

export type MatchGame = MatchGameInput & {
  gameId: number;
  lastModifiedBy: string;
};

export type PlayerResult = {
  userId: number;
  wins: number;
  losses: number;
  noShow: boolean;
  // null이면 배지를 숨긴다.
  points: number | null;
};

export type MatchResult = {
  matchId: number;
  status: MatchResultStatus;
  resultConfirmAt: string;
  match: {
    startsAt: string;
    endsAt: string;
    courtName: string;
    matchTypes: MatchType[];
  };
  participants: MatchParticipant[];
  games: MatchGame[];
  playerResults: PlayerResult[];
  report: { count: number; requiredCount: number; reportedByMe: boolean };
};

export type MatchReportReason = "MISMATCH" | "DISHONEST_INPUT" | "OTHER";

export type MatchReportInput = {
  reason: MatchReportReason;
  detail: string | null;
};
