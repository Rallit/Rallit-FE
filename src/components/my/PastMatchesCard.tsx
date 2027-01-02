import { Link } from "react-router";
import { Divider } from "@/components/Divider";
import { MatchLoadError } from "@/components/home/MatchLoadError";
import {
  formatGenderedMatchTypes,
  formatMatchDateWithYear,
} from "@/features/match-detail/format";
import {
  PAST_MATCHES_PATH,
  PAST_MATCH_RESULT_LABELS,
} from "@/features/my/pastMatches";
import { usePastMatches } from "@/hooks/usePastMatches";
import forwardIcon from "../../../assets/icons/forward-subtle.svg";
import historyIcon from "../../../assets/icons/history.svg";

const PREVIEW_COUNT = 3;
const cardStyle =
  "rounded-(--radius-large) bg-(--bg-neutral-default) p-(--spacing-padding-large)";

export function PastMatchesCard() {
  const { matches, totalCount, status, loadMore } = usePastMatches(
    "ALL",
    PREVIEW_COUNT,
  );

  if (status === "loading") {
    return (
      <div role="status">
        <span className="sr-only">지난 매치를 불러오는 중이에요.</span>
        <div
          aria-hidden="true"
          className="match-card-skeleton h-[248px] rounded-(--radius-large) bg-(--bg-neutral-default)"
        />
      </div>
    );
  }

  if (status === "error") {
    return (
      <section aria-label="지난 매치" className={cardStyle}>
        <MatchLoadError
          message="지난 매치를 불러오지 못했어요."
          onRetry={loadMore}
        />
      </section>
    );
  }

  const isEmpty = matches.length === 0;

  return (
    <Link
      to={PAST_MATCHES_PATH}
      className={`flex flex-col gap-(--spacing-gap-medium) no-underline ${cardStyle}`}
    >
      <div className="flex items-center justify-between">
        <h2 className="typography-body-bold m-0 flex items-center gap-(--spacing-gap-micro) text-(color:--fg-neutral-default)">
          {!isEmpty && (
            <span className="grid size-6 shrink-0 place-items-center">
              <img src={historyIcon} alt="" className="block" />
            </span>
          )}
          지난 매치 <span>{totalCount}</span>
        </h2>
        <img src={forwardIcon} alt="" className="block shrink-0" />
      </div>
      {isEmpty ? (
        <p className="typography-label-r-regular m-0 grid h-[120px] place-items-center text-center text-(color:--fg-neutral-tertiary)">
          <span>
            아직 참여한 매치가 없어요
            <br />
            랠릿에서 딱 맞는 매치를 찾아보세요!
          </span>
        </p>
      ) : (
        <ul className="m-0 list-none p-0">
          {matches.map(({ match, result }) => (
            <li
              key={match.matchId}
              className="flex items-center justify-between gap-(--spacing-gap-medium) py-(--spacing-padding-small)"
            >
              <div className="min-w-0">
                <p className="typography-body-medium m-0 wrap-anywhere text-(color:--fg-neutral-default)">
                  {match.courtName}
                </p>
                <p className="typography-label-r-regular m-0 flex items-center gap-(--spacing-gap-small) text-(color:--fg-neutral-secondary)">
                  <span className="shrink-0">
                    {formatMatchDateWithYear(match.startsAt)}
                  </span>
                  <Divider orientation="vertical" length={16} />
                  <span>{formatGenderedMatchTypes(match)}</span>
                </p>
              </div>
              <span
                className={`typography-label-r-medium shrink-0 ${result === "CANCELED" ? "text-(color:--fg-neutral-tertiary)" : "text-(color:--fg-neutral-secondary)"}`}
              >
                {PAST_MATCH_RESULT_LABELS[result]}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Link>
  );
}
