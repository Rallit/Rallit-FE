import { useNavigate, useSearchParams } from "react-router";
import type { PastMatchFilter } from "@/apis/matches.types";
import { FilterChip } from "@/components/FilterChip";
import { Header } from "@/components/Header";
import { MatchCard } from "@/components/MatchCard";
import { MatchListSkeleton } from "@/components/home/MatchListSkeleton";
import { MatchLoadError } from "@/components/home/MatchLoadError";
import { PageLayout } from "@/components/layout/PageLayout";
import {
  PAST_MATCH_FILTERS,
  parsePastMatchFilter,
  toPastMatchCard,
} from "@/features/my/pastMatches";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { usePastMatches } from "@/hooks/usePastMatches";

const PAGE_SIZE = 20;

function PastMatchList({ filter }: { filter: PastMatchFilter }) {
  const { matches, totalCount, hasNext, status, loadMore } = usePastMatches(
    filter,
    PAGE_SIZE,
  );
  const autoLoad = status === "success" && hasNext;
  const sentinel = useInfiniteScroll(autoLoad, loadMore);

  return (
    <div className="grid grid-cols-1 gap-(--spacing-gap-small) pt-3 pb-12">
      <p className="typography-label-r-regular m-0 min-h-5 text-(color:--fg-neutral-tertiary)">
        {totalCount !== undefined && `전체 ${totalCount}건`}
      </p>
      {matches.length > 0 && (
        <ul className="m-0 grid list-none grid-cols-1 gap-(--spacing-gap-small) p-0">
          {matches.map((item) => (
            <li key={item.match.matchId}>
              <MatchCard variant="past-list" {...toPastMatchCard(item)} />
            </li>
          ))}
        </ul>
      )}
      {status === "loading" && (
        <MatchListSkeleton label="지난 매치를 불러오는 중이에요." />
      )}
      {status === "error" && (
        <MatchLoadError
          message="지난 매치를 불러오지 못했어요."
          onRetry={loadMore}
        />
      )}
      {status === "success" && matches.length === 0 && (
        <p
          role="status"
          className="typography-body-regular m-0 py-6 text-center text-(color:--fg-neutral-tertiary)"
        >
          {filter === "ALL"
            ? "아직 참여한 매치가 없어요"
            : "조건에 맞는 매치가 없어요"}
        </p>
      )}
      {autoLoad && <div ref={sentinel} aria-hidden="true" className="h-px" />}
    </div>
  );
}

export default function PastMatchesPage() {
  const navigate = useNavigate();
  // 취소된 매치에 다녀와도 고른 필터를 유지하도록 주소에 둡니다.
  const [searchParams, setSearchParams] = useSearchParams();
  const filter = parsePastMatchFilter(searchParams.get("filter"));

  const goBack = () => {
    const historyIndex = (window.history.state as { idx?: number } | null)?.idx;
    if (historyIndex) void navigate(-1);
    else void navigate("/my", { replace: true });
  };

  return (
    <PageLayout
      background="weak"
      header={<Header variant="subpage" title="지난 매치" onBack={goBack} />}
    >
      <div
        role="group"
        aria-label="지난 매치 필터"
        className="flex flex-wrap gap-(--spacing-gap-small) py-(--spacing-padding-medium)"
      >
        {PAST_MATCH_FILTERS.map(({ value, label }) => (
          <FilterChip
            key={value}
            label={label}
            selected={filter === value}
            onClick={() =>
              setSearchParams({ filter: value }, { replace: true })
            }
          />
        ))}
      </div>
      <PastMatchList key={filter} filter={filter} />
    </PageLayout>
  );
}
