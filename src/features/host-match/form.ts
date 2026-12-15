import type { OnboardingProfile } from "@/apis/onboarding.types";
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
