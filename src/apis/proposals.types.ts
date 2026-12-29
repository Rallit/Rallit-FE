import type { CourtRegisterRequest } from "@/apis/courts.types";
import type { HostMatchUser } from "@/apis/hostMatches.types";
import type { MatchCreateRequest, MatchListItem } from "@/apis/matches.types";
import type { PlayerProfile } from "@/apis/players.types";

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

export type ProposableMatch = MatchListItem & {
  // 이 회원에게 제안할 수 없는 이유입니다. 제안을 보냈을 때의 오류 코드와 같습니다.
  proposalBlockReason: string | null;
};

type ProposalListItem = {
  proposalId: number;
  proposalStatus: "PENDING" | "ACCEPTED" | "REJECTED" | "EXPIRED";
  message: string | null;
  replyDueAt: string;
  match: MatchListItem;
};

export type ReceivedProposal = ProposalListItem & {
  proposer: HostMatchUser & Pick<PlayerProfile, "ageGroup">;
  // 호스트가 맨 앞이고, 참가가 확정된 회원이 이어집니다.
  participants: { userId: number; profileImageUrl: string | null }[];
};

export type SentProposal = ProposalListItem & { recipient: HostMatchUser };

export type SentProposalPage = {
  items: SentProposal[];
  hasNext: boolean;
  totalElements: number;
};
