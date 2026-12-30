import { Badge } from "@/components/Badge";
import { Divider } from "@/components/Divider";
import {
  formatMatchStart,
  formatMatchTypes,
  formatNtrpRange,
  formatPrice,
} from "@/features/match-detail/format";
import type { ScheduleCardInfo } from "@/features/match-schedule/schedule";
import { useSignedImage } from "@/hooks/useSignedImage";

export function ScheduleMatchCard({ match }: { match: ScheduleCardInfo }) {
  const confirmed = match.matchStatus === "CONFIRMED";
  const courtImage = useSignedImage(match.courtThumbnailUrl);
  // 배지는 값이 있을 때만 표시합니다. 순서: 모집중 → D-n → 랭킹 → 지역
  const showBadges =
    !confirmed ||
    match.daysUntil !== undefined ||
    Boolean(match.ranked) ||
    Boolean(match.areaName);

  return (
    <article className="box-border grid w-full min-w-0 grid-cols-[112px_minmax(0,1fr)] gap-(--spacing-gap-medium) overflow-hidden rounded-(--radius-large) bg-(--bg-neutral-default) p-(--spacing-padding-small) text-(color:--fg-neutral-default)">
      <div className="relative box-border flex h-28 items-end justify-end self-center overflow-hidden rounded-(--radius-small) bg-(--bg-neutral-weak) p-(--spacing-padding-micro)">
        {courtImage.url && (
          <img
            src={courtImage.url}
            alt=""
            onError={courtImage.handleError}
            className="absolute inset-0 size-full object-cover"
          />
        )}
        <span className="typography-label-r-medium relative box-border max-w-full rounded-(--radius-small) bg-(--bg-layer-overlay) px-(--spacing-padding-small) py-(--spacing-padding-micro) text-center text-(color:--fg-neutral-inverse) wrap-anywhere">
          {formatPrice(match.participationFee)}
        </span>
      </div>
      <div className="flex min-w-0 flex-col justify-between gap-(--spacing-gap-small)">
        <div className="grid gap-(--spacing-gap-small)">
          {showBadges && (
            <div className="flex flex-wrap gap-(--spacing-gap-micro)">
              {!confirmed && (
                <Badge fitContent>
                  모집중 {match.currentParticipantCount}/{match.capacity}
                </Badge>
              )}
              {match.daysUntil !== undefined && (
                <Badge variant={confirmed ? "blue" : "blue-inverse"} fitContent>
                  {match.daysUntil === 0 ? "D-Day" : `D-${match.daysUntil}`}
                </Badge>
              )}
              {match.ranked && (
                <Badge variant="blue" fitContent>
                  랭킹
                </Badge>
              )}
              {match.areaName && (
                <Badge variant="blue" fitContent>
                  {match.areaName}
                </Badge>
              )}
            </div>
          )}
          <div className="grid wrap-anywhere break-keep">
            <p className="typography-label-l-bold m-0">
              {formatMatchStart(match.startsAt)}
            </p>
            <h3 className="typography-label-r-medium m-0">{match.courtName}</h3>
          </div>
        </div>
        <div className="typography-label-r-medium flex items-center gap-(--spacing-gap-micro) text-(color:--fg-neutral-tertiary)">
          <span>{formatMatchTypes(match.matchTypes)}</span>
          <Divider orientation="vertical" length={16} />
          <span>{formatNtrpRange(match.minNtrp, match.maxNtrp)}</span>
        </div>
      </div>
    </article>
  );
}
