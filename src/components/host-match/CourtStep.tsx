import { lazy, Suspense } from "react";
import { SelectionChip } from "@/components/SelectionChip";
import {
  CourtReservationForm,
  ReservationError,
  type CourtReservationFormProps,
} from "@/components/court-reservation/CourtReservationForm";
import { ReservationEvidence } from "./ReservationEvidence";
import type { ReservationInputMode } from "@/features/court-reservation/form";

const LoadingDots = lazy(() =>
  import("./LoadingDots").catch(() => ({ default: () => <></> })),
);

export type ReservationScanStatus =
  "idle" | "analyzing" | "completed" | "failed";

function showAnalysis(dialog: HTMLDialogElement | null) {
  if (!dialog) return;
  dialog.showModal();
  return () => dialog.close();
}

type CourtStepProps = CourtReservationFormProps & {
  scanStatus: ReservationScanStatus;
  evidence: File | null;
  onEvidenceChange: (file: File | null) => void;
  mode: ReservationInputMode | null;
  onModeChange: (mode: ReservationInputMode) => void;
};

export function CourtStep({
  mode,
  onModeChange,
  scanStatus,
  evidence,
  onEvidenceChange,
  ...reservation
}: CourtStepProps) {
  const status = mode === "scan" && evidence ? scanStatus : "idle";
  const showForm =
    mode === "manual" || status === "completed" || status === "failed";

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
        <div
          className="grid gap-(--spacing-gap-medium)"
          aria-busy={status === "analyzing"}
        >
          <ReservationEvidence file={evidence} onChange={onEvidenceChange} />
          {status === "failed" && (
            <ReservationError message="사진을 인식하지 못했어요. 아래에서 입력해 주세요" />
          )}
        </div>
      )}
      {showForm && <CourtReservationForm {...reservation} />}
      {status === "analyzing" && (
        <dialog
          ref={showAnalysis}
          aria-label="예약 내역 분석"
          onCancel={(event) => event.preventDefault()}
          className="fixed inset-0 m-auto box-border h-[140px] w-[240px] flex-col items-center justify-center gap-(--spacing-gap-micro) rounded-(--radius-large) border-0 bg-(--bg-neutral-default) p-(--spacing-padding-extra-large) outline-none open:flex backdrop:bg-(--bg-layer-overlay)"
        >
          <span
            role="status"
            className="typography-headline-bold text-(color:--fg-neutral-secondary)"
          >
            분석중...
          </span>
          <div aria-hidden="true" className="h-12 w-18">
            <Suspense fallback={null}>
              <LoadingDots />
            </Suspense>
          </div>
        </dialog>
      )}
    </div>
  );
}
