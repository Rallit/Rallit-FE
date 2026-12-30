import { Navigate, useNavigate, useParams } from "react-router";
import { ApiError } from "@/apis/client";
import type { MatchResult } from "@/apis/matchResults.types";
import { Header } from "@/components/Header";
import { MatchLoadError } from "@/components/home/MatchLoadError";
import { PageLayout } from "@/components/layout/PageLayout";
import { GameRecordCard } from "@/components/match-result/GameRecordCard";
import { SummaryBox } from "@/components/SummaryBox";
import { Toast } from "@/components/Toast";
import {
  ENDED_MATCHES_PATH,
  formatDuration,
} from "@/features/home/endedMatches";
import {
  formatMatchDate,
  formatMatchTypes,
  formatTimeRange,
} from "@/features/match-detail/format";
import { useMatchResult } from "@/hooks/useMatchResult";

export default function MatchResultPage() {
  const id = Number(useParams().matchId);

  if (!Number.isSafeInteger(id) || id <= 0) {
    return <Navigate to={ENDED_MATCHES_PATH} replace />;
  }
  return <MatchResultLoader key={id} matchId={id} />;
}

function MatchResultLoader({ matchId }: { matchId: number }) {
  const navigate = useNavigate();
  const { result, error, now, retry } = useMatchResult(matchId);
  const open = result?.status === "OPEN";
  const remaining = open ? Date.parse(result.resultConfirmAt) - now : 0;

  function goBack() {
    const historyIndex = (window.history.state as { idx?: number } | null)?.idx;
    if (historyIndex) void navigate(-1);
    else void navigate(ENDED_MATCHES_PATH, { replace: true });
  }

  const notFound = error instanceof ApiError && error.status === 404;

  return (
    <PageLayout
      header={
        <Header
          variant="subpage"
          title={result && (open ? "결과 기록" : "매치 결과")}
          onBack={goBack}
        />
      }
    >
      {result ? (
        <MatchResultView result={result} />
      ) : !error ? (
        <p role="status" className="sr-only">
          매치 결과를 불러오는 중이에요
        </p>
      ) : notFound ? (
        <MatchLoadError
          message="매치 결과를 찾을 수 없어요."
          actionLabel="종료 매치로"
          onRetry={() => void navigate(ENDED_MATCHES_PATH, { replace: true })}
        />
      ) : (
        <MatchLoadError onRetry={retry} />
      )}
      <div className="pointer-events-none fixed inset-x-0 bottom-[calc(var(--unit-16)+env(safe-area-inset-bottom,0px))] z-20 mx-auto box-border flex max-w-[480px] justify-center px-(--unit-16)">
        <Toast
          message={
            remaining > 0 ? `${formatDuration(remaining)} 후 확정돼요` : null
          }
        />
      </div>
    </PageLayout>
  );
}

const sectionTitleStyle =
  "typography-headline-bold m-0 px-(--spacing-padding-micro)";

function MatchResultView({ result }: { result: MatchResult }) {
  const { match, participants, games } = result;

  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-(--spacing-gap-extra-large) pt-5 pb-24">
      <section className="grid gap-(--spacing-gap-medium)">
        <h2 className={sectionTitleStyle}>매치 정보</h2>
        <SummaryBox
          date={formatMatchDate(match.startsAt)}
          time={formatTimeRange(match.startsAt, match.endsAt)}
          region={match.courtName}
          regionLabel="장소"
          matchType={formatMatchTypes(match.matchTypes)}
        />
      </section>

      <section className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-(--spacing-gap-medium)">
        <h2 className={sectionTitleStyle}>게임 기록</h2>
        <ul className="m-0 grid list-none grid-cols-[minmax(0,1fr)] gap-(--spacing-gap-small) p-0">
          {games.map((game, index) => (
            <li key={game.gameId}>
              <GameRecordCard
                number={index + 1}
                game={game}
                participants={participants}
                editable={result.status === "OPEN"}
              />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
