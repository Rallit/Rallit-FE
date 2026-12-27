import type { OnboardingProfile } from "@/apis/onboarding.types";
import type { NewProposal } from "@/apis/proposals.types";
import type { CourtReservationState } from "@/features/court-reservation/form";
import {
  initialMatchInfoDraft,
  type MatchInfoDraft,
} from "@/features/host-match/form";
import {
  buildCourtRegisterRequest,
  buildMatchCreatePayload,
} from "@/features/host-match/request";

export const MAX_MESSAGE_LENGTH = 100;

export type NewProposalDraft = MatchInfoDraft & {
  ranked: boolean;
  message: string;
};

// 이 화면은 나이대를 받지 않아 "상관없음"으로 두고 매치 열기와 같은 검사를 씁니다.
export const initialNewProposalDraft: NewProposalDraft = {
  ...initialMatchInfoDraft,
  anyAgeGroup: true,
  ranked: false,
  message: "",
};

// 입력이 덜 됐거나 맞지 않으면 null입니다.
export function buildNewProposal(
  { draft: court, errors }: CourtReservationState,
  draft: NewProposalDraft,
  hostGender: OnboardingProfile["gender"] | undefined,
  now: Date,
): NewProposal | null {
  const registration = buildCourtRegisterRequest(court.court);
  const payload = buildMatchCreatePayload(
    court,
    draft,
    hostGender,
    now,
    errors,
  );
  if (!registration || !payload) return null;

  const { matchTypes, maleRecruitCount, femaleRecruitCount, participationFee } =
    payload.recruitment;
  const message = draft.message.trim();
  return {
    court: registration,
    match: {
      reservation: payload.reservation,
      matchTypes,
      maleRecruitCount,
      femaleRecruitCount,
      participationFee,
      ranked: draft.ranked,
    },
    ...(message && { message }),
  };
}
