import { Component, lazy, Suspense } from "react";
import { SelectionChip } from "@/components/SelectionChip";
import {
  CourtReservationForm,
  ReservationError,
  type CourtReservationFormProps,
} from "@/components/court-reservation/CourtReservationForm";
import { ReservationEvidence } from "./ReservationEvidence";
import type { ReservationInputMode } from "@/features/court-reservation/form";
import type { ReservationScanStatus } from "@/hooks/useReservationScan";

class LoadingDotsBoundary extends Component {
  state = { failed: false };

  // 새 분석에서는 이전 lazy 로딩 실패를 재사용하지 않는다.
  private readonly LoadingDots = lazy(() => import("./LoadingDots"));

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) return null;
    const { LoadingDots } = this;
    return (
      <Suspense fallback={null}>
        <LoadingDots />
      </Suspense>
    );
  }
}

function showAnalysis(dialog: HTMLDialogElement | null) {
  if (!dialog) return;
  dialog.showModal();
  return () => dialog.close();
}

type CourtStepProps = CourtReservationFormProps & {
  scanStatus: ReservationScanStatus;
  scanMessage: string | null;
  evidence: File | null;
  onEvidenceChange: (file: File | null) => void;
  mode: ReservationInputMode | null;
  onModeChange: (mode: ReservationInputMode) => void;
  label?: string;
  className?: string;
};

export function CourtStep({
  mode,
  onModeChange,
  scanStatus,
  scanMessage,
  evidence,
  onEvidenceChange,
  label,
  className = "mt-(--spacing-gap-large) pb-(--spacing-padding-large)",
  ...reservation
}: CourtStepProps) {
  const status = mode === "scan" && evidence ? scanStatus : "idle";
  const showForm =
    mode === "manual" || status === "completed" || status === "failed";

  return (
    <div className={`grid gap-(--spacing-gap-extra-large) ${className}`}>
      <div className="grid gap-(--spacing-gap-medium)">
        {label && (
          <h2 className="typography-label-r-medium m-0 text-(color:--fg-neutral-secondary)">
            {label}
          </h2>
        )}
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
      </div>
      {mode === "scan" && (
        <div
          className="grid gap-(--spacing-gap-medium)"
          aria-busy={status === "analyzing"}
        >
          <ReservationEvidence file={evidence} onChange={onEvidenceChange} />
          {scanMessage && <ReservationError message={scanMessage} />}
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
            <LoadingDotsBoundary />
          </div>
        </dialog>
      )}
    </div>
  );
}
