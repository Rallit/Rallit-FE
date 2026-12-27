import { Link } from "react-router";
import rankIcon from "../../../assets/icons/rank.svg";
import { ENDED_MATCHES_PATH } from "@/features/home/endedMatches";
import { useEndedMatches } from "@/hooks/useEndedMatches";

export function EndedMatchBanner() {
  const { matches } = useEndedMatches();
  if (!matches?.length) return null;

  return (
    <Link
      to={ENDED_MATCHES_PATH}
      className="mb-5 flex min-h-22.5 overflow-hidden rounded-(--radius-large) bg-linear-to-b from-(--bg-primary-default) to-(--lime-50) no-underline"
    >
      <span className="flex min-w-0 flex-col justify-center gap-(--spacing-gap-micro) px-(--spacing-padding-large) py-(--spacing-padding-large-plus) break-keep">
        <span className="typography-headline-bold text-(color:--fg-neutral-strong)">
          매치를 마치셨나요?
        </span>
        <span className="typography-label-r-regular text-(color:--fg-neutral-secondary)">
          결과를 입력하고 포인트를 확인하세요
        </span>
      </span>
      <span className="relative min-w-22.5 flex-1">
        <img
          src={rankIcon}
          alt=""
          className="absolute top-1.5 left-1/2 size-22.25 max-w-none -translate-x-1/2"
        />
      </span>
    </Link>
  );
}
