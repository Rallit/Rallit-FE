import type { ReactNode } from "react";
import type { MatchType } from "@/apis/matches.types";
import { Divider } from "@/components/Divider";
import {
  formatMatchStart,
  formatMatchTypes,
  formatPrice,
} from "@/features/match-detail/format";

type ScheduleMatchCardProps = {
  startsAt: string;
  courtName: string;
  matchTypes: readonly MatchType[];
  badges?: ReactNode;
  // 값이 있을 때만 이미지 위에 가격 칩을 표시합니다.
  price?: number;
};

export function ScheduleMatchCard({
  startsAt,
  courtName,
  matchTypes,
  badges,
  price,
}: ScheduleMatchCardProps) {
  return (
    <article className="box-border grid w-full min-w-0 grid-cols-[112px_minmax(0,1fr)] gap-(--spacing-gap-medium) overflow-hidden rounded-(--radius-large) bg-(--bg-neutral-default) p-(--spacing-padding-small) text-(color:--fg-neutral-default)">
      <div className="relative box-border flex h-28 items-end justify-end self-center overflow-hidden rounded-(--radius-small) bg-(--bg-neutral-weak) p-(--spacing-padding-micro)">
        {price !== undefined && (
          <span className="typography-label-r-medium relative box-border max-w-full rounded-(--radius-small) bg-(--bg-layer-overlay) px-(--spacing-padding-small) py-(--spacing-padding-micro) text-center text-(color:--fg-neutral-inverse) wrap-anywhere">
            {formatPrice(price)}
          </span>
        )}
      </div>
      <div className="flex min-w-0 flex-col justify-between gap-(--spacing-gap-small)">
        <div className="grid gap-(--spacing-gap-small)">
          {badges && (
            <div className="flex flex-wrap gap-(--spacing-gap-micro)">
              {badges}
            </div>
          )}
          <div className="grid wrap-anywhere break-keep">
            <p className="typography-label-l-bold m-0">
              {formatMatchStart(startsAt)}
            </p>
            <h3 className="typography-label-r-medium m-0">{courtName}</h3>
          </div>
        </div>
        <div className="typography-label-r-medium flex items-center gap-(--spacing-gap-micro) text-(color:--fg-neutral-tertiary)">
          <span>{formatMatchTypes(matchTypes)}</span>
          <Divider orientation="vertical" length={16} />
        </div>
      </div>
    </article>
  );
}
