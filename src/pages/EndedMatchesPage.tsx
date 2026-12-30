import { useNavigate } from "react-router";
import { Header } from "@/components/Header";
import { MatchCard } from "@/components/MatchCard";
import { MatchListSkeleton } from "@/components/home/MatchListSkeleton";
import { MatchLoadError } from "@/components/home/MatchLoadError";
import { PageLayout } from "@/components/layout/PageLayout";
import { remainingBadge } from "@/features/home/endedMatches";
import {
  getMatchResultPath,
  MATCH_RESULT_ENABLED,
} from "@/features/match-result/result";
import { useEndedMatches } from "@/hooks/useEndedMatches";

export default function EndedMatchesPage() {
  const navigate = useNavigate();
  const { matches, now, failed, retry } = useEndedMatches();

  const goBack = () => {
    const historyIndex = (window.history.state as { idx?: number } | null)?.idx;
    if (historyIndex) void navigate(-1);
    else void navigate("/");
  };

  return (
    <PageLayout
      background="weak"
      header={<Header variant="subpage" title="종료 매치" onBack={goBack} />}
    >
      {!matches && (
        <div className="pt-4">
          {failed ? (
            <MatchLoadError onRetry={retry} />
          ) : (
            <MatchListSkeleton label="종료 매치를 불러오는 중이에요." />
          )}
        </div>
      )}
      {matches?.length === 0 && (
        <p className="typography-body-regular m-0 py-6 text-center text-(color:--fg-neutral-tertiary)">
          결과를 입력할 매치가 없어요
        </p>
      )}
      {matches && matches.length > 0 && (
        <ul className="m-0 flex list-none flex-col gap-(--spacing-gap-small) px-0 pt-4 pb-12">
          {matches.map(({ id, resultConfirmAt, ...card }) => {
            // 지난 경기는 훅에서 이미 빠져 있다.
            const remaining = remainingBadge(resultConfirmAt, now)!;
            return (
              <li key={id}>
                <MatchCard
                  variant="ended-list"
                  remaining={remaining}
                  href={
                    MATCH_RESULT_ENABLED ? getMatchResultPath(id) : undefined
                  }
                  {...card}
                />
              </li>
            );
          })}
        </ul>
      )}
    </PageLayout>
  );
}
