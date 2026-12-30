import { useId, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router";
import { ApiError } from "@/apis/client";
import type { MatchGame, MatchResult } from "@/apis/matchResults.types";
import { ActionButton } from "@/components/ActionButton";
import { FilterChip } from "@/components/FilterChip";
import { Header } from "@/components/Header";
import { MatchLoadError } from "@/components/home/MatchLoadError";
import { PageLayout } from "@/components/layout/PageLayout";
import { GameRecordCard } from "@/components/match-result/GameRecordCard";
import { GameSheet } from "@/components/match-result/GameSheet";
import { PlayerResultList } from "@/components/match-result/PlayerResultList";
import { ReportSheet } from "@/components/match-result/ReportSheet";
import { SummaryBox } from "@/components/SummaryBox";
import { TextButton } from "@/components/TextButton";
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
import { getReportState } from "@/features/match-result/result";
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
  const { result, error, now, retry, addGame, updateGame, deleteGame, report } =
    useMatchResult(matchId);
  const reportSheetId = useId();
  const [reportOpen, setReportOpen] = useState(false);
  const [reportToast, setReportToast] = useState<string | null>(null);
  const sheetId = useId();
  // 고치는 게임이 없으면 새 게임을 추가한다.
  const [sheet, setSheet] = useState<{ game?: MatchGame } | null>(null);
  const open = result?.status === "OPEN";
  const remaining = open ? Date.parse(result.resultConfirmAt) - now : 0;

  function goBack() {
    const historyIndex = (window.history.state as { idx?: number } | null)?.idx;
    if (historyIndex) void navigate(-1);
    else void navigate(ENDED_MATCHES_PATH, { replace: true });
  }

  const editingId = sheet?.game?.gameId;
  const editingIndex =
    result?.games.findIndex((game) => game.gameId === editingId) ?? -1;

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
        <MatchResultView
          result={result}
          now={now}
          onReport={() => setReportOpen(true)}
          onAddGame={() => setSheet({})}
          onEditGame={(game) => setSheet({ game })}
        />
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
        {open ? (
          <Toast
            message={
              remaining > 0 ? `${formatDuration(remaining)} 후 확정돼요` : null
            }
          />
        ) : (
          <Toast message={reportToast} onDismiss={() => setReportToast(null)} />
        )}
      </div>
      {result && (
        <ReportSheet
          id={reportSheetId}
          open={reportOpen}
          onSubmit={report}
          onSubmitted={() => setReportToast("운영진에게 신고를 제출했어요.")}
          onDismiss={() => setReportOpen(false)}
        />
      )}
      {result && (
        <GameSheet
          id={sheetId}
          open={open && sheet !== null}
          number={
            editingIndex >= 0 ? editingIndex + 1 : result.games.length + 1
          }
          game={sheet?.game}
          participants={result.participants}
          onSave={(input) =>
            editingId === undefined
              ? addGame(input)
              : updateGame(editingId, input)
          }
          onDelete={async () => {
            if (editingId !== undefined) await deleteGame(editingId);
          }}
          onDismiss={() => setSheet(null)}
        />
      )}
    </PageLayout>
  );
}

const RECORD_VIEWS = [
  { value: "games", label: "게임별" },
  { value: "players", label: "플레이어별 보기" },
] as const;

const sectionTitleStyle =
  "typography-headline-bold m-0 px-(--spacing-padding-micro)";

type MatchResultViewProps = {
  result: MatchResult;
  now: number;
  onReport: () => void;
  onAddGame: () => void;
  onEditGame: (game: MatchGame) => void;
};

function MatchResultView({
  result,
  now,
  onReport,
  onAddGame,
  onEditGame,
}: MatchResultViewProps) {
  const { match, participants, games } = result;
  const open = result.status === "OPEN";
  const voided = result.status === "VOIDED";
  const { button: reportButton, notice } = getReportState(result, now);
  const [view, setView] =
    useState<(typeof RECORD_VIEWS)[number]["value"]>("games");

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
        <div className="grid gap-(--spacing-gap-small)">
          <div className="flex items-center justify-between gap-(--spacing-gap-small)">
            <h2 className={sectionTitleStyle}>게임 기록</h2>
            {reportButton && (
              <TextButton
                label={reportButton === "done" ? "신고 완료" : "신고하기"}
                disabled={reportButton === "done"}
                onClick={onReport}
                // 버튼 높이 때문에 제목 줄이 벌어지지 않게 한다.
                className={`-my-2.5 mr-1 ${reportButton === "done" ? "no-underline!" : ""}`}
              />
            )}
          </div>
          <div className="flex gap-(--spacing-gap-micro)">
            {RECORD_VIEWS.map(({ value, label }) => (
              <FilterChip
                key={value}
                label={label}
                selected={view === value}
                onClick={() => setView(value)}
              />
            ))}
          </div>
        </div>
        {view === "players" ? (
          <div className="mt-2">
            <PlayerResultList
              participants={participants}
              results={result.playerResults}
            />
          </div>
        ) : (
          <div className="grid grid-cols-[minmax(0,1fr)] gap-(--spacing-gap-small)">
            {notice && (
              <p className="typography-caption-r-medium m-0 flex justify-between gap-(--spacing-gap-small) rounded-(--radius-small) bg-(--bg-system-alert) px-(--spacing-padding-medium) py-(--spacing-padding-small) break-keep text-(color:--fg-accent-assistive)">
                <span>{notice.message}</span>
                {notice.progress && (
                  <span className="typography-caption-r-regular shrink-0">
                    {notice.progress}
                  </span>
                )}
              </p>
            )}
            {!open && games.length === 0 && (
              <p className="typography-body-regular m-0 py-6 text-center text-(color:--fg-neutral-tertiary)">
                입력된 게임 기록이 없어요
              </p>
            )}
            {games.length > 0 && (
              <ul className="m-0 grid list-none grid-cols-[minmax(0,1fr)] gap-(--spacing-gap-small) p-0">
                {games.map((game, index) => (
                  <li key={game.gameId}>
                    <GameRecordCard
                      number={index + 1}
                      game={game}
                      participants={participants}
                      editable={open}
                      voided={voided}
                      onClick={open ? () => onEditGame(game) : undefined}
                    />
                  </li>
                ))}
              </ul>
            )}
            {open && (
              <ActionButton
                variant="tertiary"
                size="M"
                fullWidth
                onClick={onAddGame}
              >
                + 게임 추가
              </ActionButton>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
