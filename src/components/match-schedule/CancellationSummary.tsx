import type { HostMatchCancellation } from "@/apis/hostMatches.types";
import { formatDateTime } from "@/features/match-detail/format";
import { CANCEL_REASON_LABELS } from "@/features/match-schedule/hostMatch";
import warningIcon from "../../../assets/icons/warning-round.svg";

type CancellationSummaryProps = {
  cancellation: HostMatchCancellation;
};

export function CancellationSummary({
  cancellation: { reason, detail, canceledAt },
}: CancellationSummaryProps) {
  return (
    <section className="grid gap-(--spacing-gap-micro) rounded-(--radius-medium) bg-(--bg-neutral-weak) px-(--spacing-padding-large) py-(--spacing-padding-medium)">
      <div className="flex items-center justify-between gap-(--spacing-gap-small)">
        <h2 className="typography-caption-r-medium m-0 text-(color:--fg-neutral-tertiary)">
          취소 사유
        </h2>
        <p className="typography-caption-r-regular m-0 flex items-center gap-(--spacing-gap-micro) text-(color:--fg-accent-assistive)">
          <img src={warningIcon} alt="" className="block shrink-0" />
          {formatDateTime(canceledAt)} 취소한 매치예요
        </p>
      </div>
      <p className="typography-body-regular m-0 wrap-anywhere whitespace-pre-line text-(color:--fg-neutral-secondary)">
        {detail ?? CANCEL_REASON_LABELS[reason]}
      </p>
    </section>
  );
}
