import { useId, useState } from "react";
import type {
  MatchReportInput,
  MatchReportReason,
} from "@/apis/matchResults.types";
import { BottomCTA } from "@/components/BottomCTA";
import { BottomSheet } from "@/components/BottomSheet";
import { DropdownMenu } from "@/components/DropdownMenu";
import { Select } from "@/components/Select";
import {
  canSubmitReport,
  REPORT_DETAIL_MAX_LENGTH,
  REPORT_DETAIL_MIN_LENGTH,
  REPORT_REASON_LABELS,
} from "@/features/match-result/result";

const REASONS = Object.keys(REPORT_REASON_LABELS) as MatchReportReason[];

type ReportSheetProps = {
  id: string;
  open: boolean;
  onSubmit: (input: MatchReportInput) => Promise<void>;
  onSubmitted: () => void;
  onDismiss: () => void;
};

export function ReportSheet({
  id,
  open,
  onSubmit,
  onSubmitted,
  onDismiss,
}: ReportSheetProps) {
  const [submitting, setSubmitting] = useState(false);

  return (
    <BottomSheet
      id={id}
      title="신고하기"
      open={open}
      onDismiss={onDismiss}
      backdrop="overlay"
      dismissible={!submitting}
    >
      {(dismiss) =>
        open && (
          <ReportSheetContent
            submitting={submitting}
            setSubmitting={setSubmitting}
            onSubmit={onSubmit}
            onSubmitted={() => dismiss(onSubmitted)}
            onCancel={() => dismiss()}
          />
        )
      }
    </BottomSheet>
  );
}

type ReportSheetContentProps = Pick<
  ReportSheetProps,
  "onSubmit" | "onSubmitted"
> & {
  submitting: boolean;
  setSubmitting: (submitting: boolean) => void;
  onCancel: () => void;
};

// 시트를 열 때마다 새로 만들어지므로 항상 빈 값에서 시작한다.
function ReportSheetContent({
  submitting,
  setSubmitting,
  onSubmit,
  onSubmitted,
  onCancel,
}: ReportSheetContentProps) {
  const labelId = useId();
  const [reason, setReason] = useState<MatchReportReason | null>(null);
  const [detail, setDetail] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const other = reason === "OTHER";
  const reasonLabel = reason ? REPORT_REASON_LABELS[reason] : undefined;

  async function submit() {
    if (!reason) return;
    setSubmitting(true);
    setFailed(false);
    try {
      await onSubmit({ reason, detail: other ? detail.trim() : null });
      onSubmitted();
    } catch {
      setFailed(true);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid gap-(--spacing-gap-large)">
      <p className="typography-body-regular m-0 px-(--spacing-padding-large) break-keep whitespace-pre-line text-(color:--fg-neutral-secondary)">
        {
          "신고는 결과 확정 후 7일 이내에 가능하며,\n인당 1회만 제출할 수 있어요."
        }
      </p>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-(--spacing-gap-medium) px-(--spacing-padding-large) pt-(--spacing-padding-medium)">
        <p id={labelId} className="typography-label-r-medium m-0">
          신고 사유
        </p>
        <div className="relative">
          <Select
            value={reasonLabel}
            aria-label={`신고 사유 ${reasonLabel ?? "선택해주세요"}`}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((current) => !current)}
          />
          <DropdownMenu
            open={menuOpen}
            label="신고 사유"
            onClose={() => setMenuOpen(false)}
            items={REASONS.map((value) => ({
              label: REPORT_REASON_LABELS[value],
              onSelect: () => setReason(value),
            }))}
            className="top-full left-0 w-full!"
          />
        </div>

        {other && (
          <div className="grid gap-(--spacing-gap-small)">
            <textarea
              aria-label="직접 입력한 신고 사유"
              aria-required="true"
              placeholder="텍스트를 입력하세요"
              maxLength={REPORT_DETAIL_MAX_LENGTH}
              value={detail}
              onChange={(event) => setDetail(event.target.value)}
              className="typography-label-r-regular field-sizing-content box-border block max-h-[400px] min-h-[100px] w-full resize-none rounded-(--radius-small) border border-solid border-(--border-neutral-default) bg-(--bg-neutral-default) p-(--spacing-padding-medium) text-(color:--fg-neutral-default) outline-none placeholder:text-(color:--fg-neutral-tertiary) focus:border-(--border-brand-focus)"
            />
            <p className="typography-caption-r-regular m-0 flex justify-between gap-(--spacing-gap-micro)">
              <span className="text-(color:--fg-neutral-secondary)">
                사유를 {REPORT_DETAIL_MIN_LENGTH}자 이상 입력해주세요.
              </span>
              <span className="text-(color:--fg-neutral-tertiary)">
                {detail.length}/{REPORT_DETAIL_MAX_LENGTH}
              </span>
            </p>
          </div>
        )}

        <p className="typography-label-r-regular m-0 mt-2 rounded-(--radius-small) bg-(--bg-system-alert) p-(--spacing-padding-medium) break-keep text-(color:--fg-accent-assistive)">
          참가자의 3/4 이상이 신고하면 매치가 무효 처리되니 신중히 진행해
          주세요.
        </p>
      </div>

      {failed && (
        <p
          role="alert"
          className="typography-caption-r-regular m-0 text-center text-(color:--fg-system-error)"
        >
          제출하지 못했어요. 다시 시도해 주세요.
        </p>
      )}
      <div className="py-(--spacing-padding-medium)">
        <BottomCTA
          layout="horizontal"
          primaryAction={{
            children: "제출하기",
            disabled: submitting || !canSubmitReport(reason, detail),
            onClick: () => void submit(),
          }}
          secondaryAction={{
            variant: "tertiary",
            children: "취소",
            disabled: submitting,
            onClick: onCancel,
          }}
        />
      </div>
    </div>
  );
}
