import type { CourtRegisterRequest } from "@/apis/courts.types";
import type { MatchCreateRequest } from "@/apis/matches.types";

type NewMatch = Pick<
  MatchCreateRequest["recruitment"],
  "matchTypes" | "maleRecruitCount" | "femaleRecruitCount" | "participationFee"
> & {
  reservation: Omit<MatchCreateRequest["reservation"], "evidenceUploadId">;
  ranked: boolean;
};

// 코트를 등록하기 전이라 courtId가 아직 없는 새 경기입니다.
export type NewProposal = {
  court: CourtRegisterRequest;
  match: Omit<NewMatch, "reservation"> & {
    reservation: Omit<NewMatch["reservation"], "courtId">;
  };
  message?: string;
};

// 내가 연 매치를 고르거나, 새 경기를 입력해 제안합니다.
export type ProposalRequest = { recipientUserId: number } & (
  { matchId: number } | { newMatch: NewMatch; message?: string }
);

export type Proposal = {
  proposalId: number;
  matchId: number;
};

export type SentProposal = {
  proposalStatus: "PENDING" | "ACCEPTED" | "REJECTED" | "EXPIRED";
  recipient: { userId: number };
  match: { matchId: number };
};
