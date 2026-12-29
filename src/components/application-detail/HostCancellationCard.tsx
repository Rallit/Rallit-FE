import type { ApplicationDetail } from "@/apis/applications.types";
import { Profile } from "@/components/Profile";
import { CANCEL_REASON_LABELS } from "@/features/match-schedule/hostMatch";
import { useSignedImage } from "@/hooks/useSignedImage";

type HostCancellationCardProps = {
  host: ApplicationDetail["host"];
  cancellation: NonNullable<ApplicationDetail["match"]["cancellation"]>;
};

export function HostCancellationCard({
  host,
  cancellation: { reason, detail },
}: HostCancellationCardProps) {
  const image = useSignedImage(host.profileImageUrl);

  return (
    <section
      aria-label="취소 사유"
      className="grid gap-(--spacing-gap-large) rounded-(--radius-large) bg-(--bg-neutral-weak) p-(--spacing-padding-large)"
    >
      <div className="flex items-center gap-(--spacing-gap-medium)">
        <Profile src={image.url} size="S" onError={image.handleError} />
        <div className="min-w-0">
          <p className="typography-label-r-bold m-0 truncate text-(color:--fg-neutral-secondary)">
            {host.nickname}
          </p>
          <p className="typography-caption-r-medium m-0 text-(color:--fg-neutral-tertiary)">
            호스트
          </p>
        </div>
      </div>
      <p className="typography-label-r-regular m-0 wrap-anywhere whitespace-pre-line text-(color:--fg-neutral-default)">
        {detail ?? CANCEL_REASON_LABELS[reason]}
      </p>
    </section>
  );
}
