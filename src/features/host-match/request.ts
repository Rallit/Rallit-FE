import type { CourtPlace, CourtRegisterRequest } from "@/apis/courts.types";
import type { MatchCreateRequest } from "@/apis/matches.types";
import type { OnboardingProfile } from "@/apis/onboarding.types";
import {
  isCourtDraftReady,
  type CourtDraft,
  type ReservationErrors,
} from "@/features/court-reservation/form";
import { matchFormats } from "@/features/match/conditions";
import { isMatchInfoDraftReady, type MatchInfoDraft } from "./form";

export type MatchCreatePayload = {
  reservation: Omit<
    MatchCreateRequest["reservation"],
    "courtId" | "evidenceUploadId"
  >;
  recruitment: MatchCreateRequest["recruitment"];
};

const UUID_PATTERN = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i;

export function isValidEvidenceUploadId(id: string) {
  return typeof id === "string" && UUID_PATTERN.test(id);
}

export function buildCourtRegisterRequest(
  court: CourtPlace | null,
): CourtRegisterRequest | null {
  if (!court) return null;
  const { kakaoPlaceId, name, latitude, longitude } = court;
  if (
    typeof kakaoPlaceId !== "string" ||
    !/^\d{1,20}$/.test(kakaoPlaceId) ||
    typeof name !== "string" ||
    !name.trim() ||
    name.length > 100 ||
    !Number.isFinite(latitude) ||
    Math.abs(latitude) > 90 ||
    !Number.isFinite(longitude) ||
    Math.abs(longitude) > 180
  ) {
    return null;
  }
  return { kakaoPlaceId, name, latitude, longitude };
}

function formatHour(hour: number) {
  return `${String(hour).padStart(2, "0")}:00`;
}

export function buildMatchCreatePayload(
  court: CourtDraft,
  match: MatchInfoDraft,
  hostGender: OnboardingProfile["gender"] | undefined,
  now: Date,
  errors: ReservationErrors,
): MatchCreatePayload | null {
  const { date, startHour, endHour } = court;
  const { matchFormat } = match;
  if (
    errors.date ||
    errors.startHour ||
    errors.endHour ||
    !Number.isFinite(now.getTime()) ||
    date === null ||
    startHour === null ||
    endHour === null ||
    !isCourtDraftReady(court, now) ||
    !matchFormat ||
    !matchFormats.some(({ value }) => value === matchFormat) ||
    !isMatchInfoDraftReady(match, hostGender)
  ) {
    return null;
  }

  return {
    reservation: {
      courtNumber: court.courtNumber.trim(),
      date,
      startTime: formatHour(startHour),
      endTime: formatHour(endHour),
    },
    recruitment: {
      matchTypes: [matchFormat],
      sameGenderOnly: match.sameGenderOnly,
      maleRecruitCount: match.maleRecruitCount,
      femaleRecruitCount: match.femaleRecruitCount,
      minNtrp: match.ntrp[0],
      maxNtrp: match.ntrp[1],
      preferredAgeGroups: match.anyAgeGroup
        ? []
        : [...match.preferredAgeGroups],
      participationFee: Number(match.fee),
    },
  };
}

export function buildMatchCreateRequest(
  payload: MatchCreatePayload,
  courtId: number,
  evidenceUploadId?: string | null,
): MatchCreateRequest | null {
  if (!Number.isSafeInteger(courtId) || courtId <= 0) return null;
  if (evidenceUploadId != null && !isValidEvidenceUploadId(evidenceUploadId)) {
    return null;
  }

  return {
    reservation: {
      ...payload.reservation,
      courtId,
      ...(evidenceUploadId == null ? {} : { evidenceUploadId }),
    },
    recruitment: payload.recruitment,
  };
}
