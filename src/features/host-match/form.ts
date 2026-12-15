import type { OnboardingProfile } from "@/apis/onboarding.types";
import type { CourtDraft } from "@/features/court-reservation/form";
import type { MatchFormat } from "@/features/match/conditions";

export const HOST_MATCH_NEW_PATH = "/host/matches/new";
export const HOST_MATCH_PREVIEW_PATH = "/host/matches/preview";

export type HostMatchPreviewSummary = {
  courtName: string;
  dateTimeLabel: string;
  current: number;
  capacity: number;
  status: "recruiting" | "confirmed";
};

export type MatchInfoDraft = {
  matchFormat: MatchFormat | null;
  sameGenderOnly: boolean;
  maleRecruitCount: number;
  femaleRecruitCount: number;
  ntrp: readonly [minimum: number, maximum: number];
  preferredAgeGroups: OnboardingProfile["ageGroup"][];
  anyAgeGroup: boolean;
  fee: string;
};

export const initialMatchInfoDraft: MatchInfoDraft = {
  matchFormat: null,
  sameGenderOnly: false,
  maleRecruitCount: 0,
  femaleRecruitCount: 0,
  ntrp: [1, 2],
  preferredAgeGroups: [],
  anyAgeGroup: false,
  fee: "",
};

export function isHostMatchDirty(
  court: CourtDraft,
  match: MatchInfoDraft,
  hasEvidence: boolean,
) {
  return (
    court.court !== null ||
    court.courtNumber !== "" ||
    court.date !== null ||
    court.startHour !== null ||
    court.endHour !== null ||
    hasEvidence ||
    match.matchFormat !== null ||
    match.sameGenderOnly ||
    match.maleRecruitCount !== 0 ||
    match.femaleRecruitCount !== 0 ||
    match.ntrp[0] !== initialMatchInfoDraft.ntrp[0] ||
    match.ntrp[1] !== initialMatchInfoDraft.ntrp[1] ||
    match.preferredAgeGroups.length > 0 ||
    match.anyAgeGroup ||
    match.fee !== ""
  );
}

export function isMatchInfoDraftReady(draft: MatchInfoDraft) {
  return (
    draft.matchFormat !== null &&
    draft.maleRecruitCount + draft.femaleRecruitCount > 0 &&
    (draft.anyAgeGroup || draft.preferredAgeGroups.length > 0) &&
    draft.fee.trim() !== ""
  );
}

export function toFeeDigits(input: string) {
  return input.replace(/\D/g, "").replace(/^0+(?=\d)/, "");
}

export function formatFee(fee: string) {
  return fee ? BigInt(fee).toLocaleString("ko-KR") : "";
}
