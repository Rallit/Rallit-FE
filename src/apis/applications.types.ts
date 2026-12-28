import type {
  ApplicationStatus,
  MatchStatus,
  MatchType,
} from "@/apis/matches.types";

export type ApplicationCancelReason =
  | "SCHEDULE_CONFLICT"
  | "HEALTH_ISSUE"
  | "CHANGE_OF_MIND"
  | "OTHER"
  | "MATCH_CANCELED";

export type MyApplication = {
  applicationId: number;
  applicationStatus: ApplicationStatus;
  cancelReason: ApplicationCancelReason | null;
  appliedAt: string;
  closedAt: string | null;
  matchId: number;
  matchStatus: MatchStatus;
  matchTypes: MatchType[];
  startsAt: string;
  endsAt: string;
  courtName: string;
  courtAddress: string;
  courtNumber: string | null;
  areaName: string | null;
  courtThumbnailUrl: string | null;
  participationFee: number;
  minNtrp: number | null;
  maxNtrp: number | null;
  currentParticipantCount: number;
  capacity: number;
  paymentDueAt: string | null;
};
