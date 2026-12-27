import { useState } from "react";
import {
  initialCourtReservation,
  type CourtDraft,
  type ReservationInputMode,
  type ReservationSelection,
} from "@/features/court-reservation/form";
import { mapReservationScan } from "@/features/host-match/reservationScan";
import {
  buildNewProposal,
  initialNewProposalDraft,
  type NewProposalDraft,
} from "@/features/players/newProposal";
import { useAuthContext } from "@/hooks/useAuthContext";
import { useReservationClock } from "@/hooks/useReservationClock";
import { useReservationScan } from "@/hooks/useReservationScan";

export function useNewProposal(onEdit: () => void) {
  const { authState } = useAuthContext();
  const hostGender =
    authState.status === "authenticated"
      ? authState.user.profile?.gender
      : undefined;
  const [draft, setDraft] = useState(initialNewProposalDraft);
  const [inputMode, setInputMode] = useState<ReservationInputMode | null>(null);
  const [reservation, setReservation] = useState(initialCourtReservation);
  const { now, refresh } = useReservationClock(setReservation);
  const { state: scan, changeEvidence } = useReservationScan((result) => {
    setReservation(mapReservationScan(result, refresh()));
  });

  const reservationShown =
    inputMode === "manual" ||
    (inputMode === "scan" &&
      (scan.status === "completed" || scan.status === "failed"));

  const build = (at: Date) =>
    reservationShown
      ? buildNewProposal(reservation, draft, hostGender, at)
      : null;

  return {
    draft,
    inputMode,
    reservation,
    now,
    scan,
    ready: build(now) !== null,
    create: () => build(refresh()),
    refresh,
    changeDraft: (change: Partial<NewProposalDraft>) => {
      onEdit();
      setDraft((previous) => ({ ...previous, ...change }));
    },
    changeInputMode: (mode: ReservationInputMode) => {
      onEdit();
      setInputMode(mode);
    },
    changeCourt: (change: Partial<CourtDraft>) => {
      onEdit();
      setReservation((previous) => ({
        ...previous,
        draft: { ...previous.draft, ...change },
      }));
    },
    confirmTime: (
      selection: ReservationSelection,
      phase: "check" | "commit",
    ) => {
      onEdit();
      refresh(selection, phase);
    },
    changeEvidence: (file: File | null) => {
      onEdit();
      if (file) setReservation(initialCourtReservation);
      void changeEvidence(file);
    },
  };
}
