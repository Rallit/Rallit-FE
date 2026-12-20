import { useEffect, useRef, useState } from "react";
import { ApiError } from "@/apis/client";
import { registerCourt } from "@/apis/courts";
import type { CourtResponse } from "@/apis/courts.types";
import { createMatch } from "@/apis/matches";
import type { MatchCreateResponse } from "@/apis/matches.types";
import type { OnboardingProfile } from "@/apis/onboarding.types";
import {
  isReservationTimeValid,
  type CourtDraft,
  type ReservationErrors,
} from "@/features/court-reservation/form";
import type { MatchInfoDraft } from "@/features/host-match/form";
import {
  buildCourtRegisterRequest,
  buildMatchCreatePayload,
  buildMatchCreateRequest,
  isValidEvidenceUploadId,
} from "@/features/host-match/request";

type Submission = {
  court: CourtDraft;
  match: MatchInfoDraft;
  hostGender: OnboardingProfile["gender"] | undefined;
  errors: ReservationErrors;
  evidenceUploadId?: string;
};

export type CreationState =
  | { status: "idle" | "submitting" | "success" }
  | { status: "failed"; reason: "validation" | "expired" }
  | { status: "failed"; reason: "court" | "rejected"; error: unknown }
  | { status: "uncertain"; error: unknown };

const rejectionCodes = new Set([
  "COURT_PLACE_NOT_VERIFIED",
  "COURT_UNSUPPORTED_AREA",
  "COURT_NOT_FOUND",
  "COURT_SLOT_OVERLAPPED",
  "MATCH_INVALID_SCHEDULE",
  "MATCH_RESERVATION_DATE_OUT_OF_RANGE",
  "MATCH_START_TOO_SOON",
  "MATCH_INVALID_RECRUIT_COUNT",
  "MATCH_SAME_GENDER_CONFLICT",
  "MATCH_TYPE_GENDER_CONFLICT",
  "MATCH_INVALID_RECRUITMENT_NTRP",
  "IMAGE_UPLOAD_NOT_FOUND",
  "IMAGE_UPLOAD_EXPIRED",
  "IMAGE_UPLOAD_NOT_READY",
  "IMAGE_UPLOAD_ALREADY_USED",
]);

function isCreationRejected(error: unknown) {
  return (
    error instanceof ApiError &&
    error.kind === "api" &&
    error.status !== undefined &&
    error.status >= 400 &&
    error.status < 500 &&
    error.code !== undefined &&
    rejectionCodes.has(error.code)
  );
}

export function useHostMatchCreation() {
  const [state, setState] = useState<CreationState>({ status: "idle" });
  const submission = useRef<AbortController | "locked" | null>(null);

  useEffect(() => {
    return () => {
      if (submission.current instanceof AbortController) {
        submission.current.abort();
      }
    };
  }, []);

  async function submit({
    court,
    match,
    hostGender,
    errors,
    evidenceUploadId,
  }: Submission): Promise<{
    court: CourtResponse;
    match: MatchCreateResponse;
  } | null> {
    if (submission.current) return null;

    const reservation = { ...court };
    const registration = buildCourtRegisterRequest(reservation.court);
    const payload = buildMatchCreatePayload(
      reservation,
      match,
      hostGender,
      new Date(),
      errors,
    );
    if (
      !registration ||
      !payload ||
      (evidenceUploadId !== undefined &&
        !isValidEvidenceUploadId(evidenceUploadId))
    ) {
      setState({ status: "failed", reason: "validation" });
      return null;
    }

    const controller = new AbortController();
    const { signal } = controller;
    submission.current = controller;
    setState({ status: "submitting" });
    let creating = false;
    try {
      const registered = await registerCourt(registration, signal);
      if (signal.aborted) return null;

      if (!isReservationTimeValid(reservation, new Date())) {
        setState({ status: "failed", reason: "expired" });
        return null;
      }

      const request = buildMatchCreateRequest(
        payload,
        registered.courtId,
        evidenceUploadId,
      );
      if (!request) {
        setState({ status: "failed", reason: "validation" });
        return null;
      }

      creating = true;
      const created = await createMatch(request, signal);
      if (signal.aborted) return null;

      submission.current = "locked";
      setState({ status: "success" });
      return { court: registered, match: created };
    } catch (error) {
      if (signal.aborted) return null;

      if (creating && !isCreationRejected(error)) {
        // 응답을 확인하지 못해도 서버에서 이미 생성했을 수 있다.
        submission.current = "locked";
        setState({ status: "uncertain", error });
      } else {
        setState({
          status: "failed",
          reason: creating ? "rejected" : "court",
          error,
        });
      }
      return null;
    } finally {
      if (submission.current === controller) submission.current = null;
    }
  }

  function clearFailure() {
    setState((current) =>
      current.status === "failed" ? { status: "idle" } : current,
    );
  }

  return { state, submit, clearFailure };
}
