import { SelectionChip } from "@/components/SelectionChip";
import {
  CourtReservationForm,
  type CourtReservationFormProps,
} from "@/components/court-reservation/CourtReservationForm";
import { ReservationEvidence } from "./ReservationEvidence";
import type { ReservationInputMode } from "@/features/court-reservation/form";

type CourtStepProps = CourtReservationFormProps & {
  evidence: File | null;
  onEvidenceChange: (file: File | null) => void;
  mode: ReservationInputMode | null;
  onModeChange: (mode: ReservationInputMode) => void;
};

export function CourtStep({
  mode,
  onModeChange,
  evidence,
  onEvidenceChange,
  ...reservation
}: CourtStepProps) {
  return (
    <div className="mt-(--spacing-gap-large) grid gap-(--spacing-gap-extra-large) pb-(--spacing-padding-large)">
      <div
        role="group"
        aria-label="예약 정보 입력 방식"
        className="flex gap-(--spacing-gap-small)"
      >
        <SelectionChip
          className="min-w-31"
          label="예약 내역 스캔"
          selected={mode === "scan"}
          onClick={() => onModeChange("scan")}
        />
        <SelectionChip
          className="min-w-30"
          label="직접 입력하기"
          selected={mode === "manual"}
          onClick={() => onModeChange("manual")}
        />
      </div>
      {mode === "scan" && (
        <ReservationEvidence file={evidence} onChange={onEvidenceChange} />
      )}
      {mode === "manual" && <CourtReservationForm {...reservation} />}
    </div>
  );
}
