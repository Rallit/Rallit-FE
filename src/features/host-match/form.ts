import type { OnboardingProfile } from "@/apis/onboarding.types";
import type { CourtDraft } from "@/features/court-reservation/form";
import {
  MAX_NTRP,
  MIN_NTRP,
  NTRP_STEP,
  type MatchFormat,
} from "@/features/match/conditions";

export const HOST_MATCH_NEW_PATH = "/host/matches/new";
export const HOST_MATCH_COMPLETE_PATH = "/host/matches/complete";
export const HOST_MATCH_PREVIEW_PATH = "/host/matches/preview";

export const MAX_RECRUIT_COUNT = 5;
const MAX_PARTICIPATION_FEE = 2_147_483_647;

export type HostMatchCompleteSummary = {
  matchId: number;
  date: string;
  time: string;
  region: string;
  matchType: string;
};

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

function isValidNtrp(value: number) {
  return (
    Number.isFinite(value) &&
    value >= MIN_NTRP &&
    value <= MAX_NTRP &&
    Number.isInteger((value - MIN_NTRP) / NTRP_STEP)
  );
}

export function isMatchInfoDraftReady(
  draft: MatchInfoDraft,
  hostGender: OnboardingProfile["gender"] | undefined,
) {
  const { maleRecruitCount, femaleRecruitCount, matchFormat, sameGenderOnly } =
    draft;
  const total = maleRecruitCount + femaleRecruitCount;
  if (
    matchFormat === null ||
    !Number.isInteger(maleRecruitCount) ||
    !Number.isInteger(femaleRecruitCount) ||
    maleRecruitCount < 0 ||
    femaleRecruitCount < 0 ||
    total < 1 ||
    total > MAX_RECRUIT_COUNT
  ) {
    return false;
  }

  const mixedDoubles = matchFormat === "MIXED_DOUBLES";
  if (sameGenderOnly || mixedDoubles) {
    if (!hostGender || (sameGenderOnly && mixedDoubles)) return false;
    const oppositeGenderCount =
      hostGender === "MALE" ? femaleRecruitCount : maleRecruitCount;
    if (sameGenderOnly && oppositeGenderCount > 0) return false;
    if (mixedDoubles && oppositeGenderCount < 1) return false;
  }

  const [minNtrp, maxNtrp] = draft.ntrp;
  return (
    isValidNtrp(minNtrp) &&
    isValidNtrp(maxNtrp) &&
    minNtrp <= maxNtrp &&
    (draft.anyAgeGroup || draft.preferredAgeGroups.length > 0) &&
    typeof draft.fee === "string" &&
    /^\d+$/.test(draft.fee) &&
    Number(draft.fee) <= MAX_PARTICIPATION_FEE
  );
}

export function toFeeDigits(input: string) {
  return input.replace(/\D/g, "").replace(/^0+(?=\d)/, "");
}

export function formatFee(fee: string) {
  return fee ? BigInt(fee).toLocaleString("ko-KR") : "";
}
