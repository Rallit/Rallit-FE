import { useLayoutEffect } from "react";
import { Link, useNavigate } from "react-router";
import { Dialog } from "@/components/Dialog";
import { Header } from "@/components/Header";
import { MatchLoadError } from "@/components/home/MatchLoadError";
import { PageLayout } from "@/components/layout/PageLayout";
import { SnackBar } from "@/components/match-schedule/SnackBar";
import { ReceivedProposalCard } from "@/components/players/ReceivedProposalCard";
import { Toast } from "@/components/Toast";
import { useReceivedProposalsContext } from "@/hooks/useReceivedProposals";
import { getPageScroller } from "@/platform/pageScroll.web";
import warningIcon from "../../assets/icons/toast-warning-round.svg";

export default function ReceivedProposalsPage() {
  const navigate = useNavigate();
  const {
    status,
    proposals,
    now,
    retry,
    rejected,
    clearRejected,
    processing,
    undoReject,
    toast,
    clearToast,
    ended,
    clearEnded,
    listScrollTop,
  } = useReceivedProposalsContext();

  // 목록을 다시 불러오면 카드가 나온 뒤에 위치를 되돌립니다.
  useLayoutEffect(() => {
    if (status !== "success") return;
    getPageScroller()?.scrollTo(0, listScrollTop.current);
  }, [status, listScrollTop]);

  const goBack = () => {
    const historyIndex = (window.history.state as { idx?: number } | null)?.idx;
    if (historyIndex) void navigate(-1);
    else void navigate("/players", { replace: true });
  };

  return (
    <PageLayout
      background="weak"
      header={<Header variant="subpage" title="받은 제안" onBack={goBack} />}
    >
      {/* 스낵바가 떠 있는 동안 마지막 카드가 가려지지 않게 여백을 늘립니다. */}
      <div
        className={`grid grid-cols-1 gap-(--spacing-gap-medium) pt-(--spacing-padding-large) ${rejected ? "pb-24" : "pb-(--spacing-padding-large)"}`}
      >
        <p className="typography-label-r-regular m-0 min-h-5 text-(color:--fg-neutral-tertiary)">
          {status === "success" && `전체 ${proposals.length}건`}
        </p>
        {status === "loading" && (
          <div role="status">
            <span className="sr-only">받은 제안을 불러오는 중이에요.</span>
            <div aria-hidden="true" className="grid gap-(--spacing-gap-small)">
              {[0, 1, 2].map((index) => (
                <div
                  key={index}
                  className="match-card-skeleton h-28 rounded-(--radius-large) bg-(--bg-neutral-default)"
                />
              ))}
            </div>
          </div>
        )}
        {status === "error" && (
          <MatchLoadError
            message="받은 제안을 불러오지 못했어요."
            onRetry={retry}
          />
        )}
        {status === "success" &&
          (proposals.length === 0 ? (
            <p
              role="status"
              className="typography-body-regular m-0 grid h-[480px] place-items-center text-(color:--fg-neutral-tertiary)"
            >
              받은 제안이 없어요.
            </p>
          ) : (
            <ul className="m-0 grid list-none grid-cols-1 gap-(--spacing-gap-small) p-0">
              {proposals.map((proposal) => (
                <li key={proposal.proposalId}>
                  <Link
                    to={String(proposal.proposalId)}
                    state={{ fromList: true }}
                    onClick={() => {
                      clearEnded();
                      listScrollTop.current = getPageScroller()?.scrollTop ?? 0;
                    }}
                    className="block rounded-(--radius-large) text-inherit no-underline"
                  >
                    <ReceivedProposalCard proposal={proposal} now={now} />
                  </Link>
                </li>
              ))}
            </ul>
          ))}
      </div>
      <div className="pointer-events-none fixed inset-x-0 bottom-[calc(var(--unit-16)+env(safe-area-inset-bottom,0px))] z-20 mx-auto box-border flex max-w-[480px] flex-col items-center gap-(--spacing-gap-small) px-(--unit-16)">
        <Toast
          message={toast?.message ?? null}
          icon={warningIcon}
          onDismiss={clearToast}
        />
        <SnackBar
          message={rejected && "매치 제안을 거절했어요"}
          onUndo={rejected ? () => void undoReject(rejected) : undefined}
          undoDisabled={processing || status === "loading"}
          onClose={clearRejected}
        />
      </div>
      {ended && (
        <Dialog
          variant="alert"
          open
          title={ended.title}
          description={ended.description}
          confirmLabel="확인"
          onConfirm={clearEnded}
        />
      )}
    </PageLayout>
  );
}
