import { useRef } from "react";
import closeIcon from "../../../assets/icons/close.svg";
import { IconButton } from "@/components/IconButton";
import { UploadZone } from "@/components/UploadZone";
import { CourtReservationForm } from "@/components/court-reservation/CourtReservationForm";
import type { CourtDraft } from "@/features/court-reservation/form";

type CourtStepProps = {
  value: CourtDraft;
  onChange: (value: CourtDraft) => void;
  evidenceUrl: string | null;
  onEvidenceChange: (file: File | null) => void;
};

const labelStyle =
  "typography-label-r-medium text-(color:--fg-neutral-secondary)";

export function CourtStep({
  value,
  onChange,
  evidenceUrl,
  onEvidenceChange,
}: CourtStepProps) {
  const evidenceInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="mt-(--spacing-gap-extra-large) grid gap-(--spacing-gap-extra-large) pb-(--spacing-padding-large)">
      <CourtReservationForm value={value} onChange={onChange} />

      <div className="grid gap-(--spacing-gap-medium)">
        <div className="flex items-center justify-between">
          <p className={`m-0 ${labelStyle}`}>예약 증빙 자료</p>
          <span className="typography-caption-r-medium text-(color:--fg-neutral-subtle)">
            {evidenceUrl ? 1 : 0}/1
          </span>
        </div>
        {evidenceUrl ? (
          <div className="relative size-[98px]">
            <img
              src={evidenceUrl}
              alt="예약 증빙 자료 미리보기"
              className="box-border block size-full rounded-(--radius-small) border border-solid border-(--border-neutral-default) object-cover"
            />
            <span className="absolute top-[-9px] left-[76px] grid rounded-(--radius-full) border border-solid border-(--border-neutral-default) bg-(--bg-neutral-default) p-(--spacing-padding-micro)">
              <IconButton
                size="small"
                icon={closeIcon}
                iconColor="var(--fg-neutral-secondary)"
                aria-label="예약 증빙 자료 삭제"
                onClick={() => onEvidenceChange(null)}
                className="-m-3"
              />
            </span>
          </div>
        ) : (
          <UploadZone
            caption="예약 내역 또는 예약 확인 화면을 올려주세요"
            aria-label="예약 증빙 자료 올리기"
            onClick={() => evidenceInputRef.current?.click()}
          />
        )}
        <input
          ref={evidenceInputRef}
          type="file"
          accept="image/jpeg,image/png,.jpg,.jpeg,.png"
          hidden
          onChange={(event) => {
            const file = event.currentTarget.files?.[0] ?? null;
            event.currentTarget.value = "";
            if (file) onEvidenceChange(file);
          }}
        />
      </div>
    </div>
  );
}
