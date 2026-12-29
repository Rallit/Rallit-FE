import { useNavigate } from "react-router";
import { Header } from "@/components/Header";
import { MatchLoadError } from "@/components/home/MatchLoadError";
import { PageLayout } from "@/components/layout/PageLayout";
import { ReceivedProposalCard } from "@/components/players/ReceivedProposalCard";
import { useReceivedProposals } from "@/hooks/useReceivedProposals";

export default function ReceivedProposalsPage() {
  const navigate = useNavigate();
  const { status, proposals, now, retry } = useReceivedProposals();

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
      <div className="grid grid-cols-1 gap-(--spacing-gap-medium) py-(--spacing-padding-large)">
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
              {/* 제안 확인(PLY-03) 화면이 생기면 카드를 눌러 이동합니다. */}
              {proposals.map((proposal) => (
                <li key={proposal.proposalId}>
                  <ReceivedProposalCard proposal={proposal} now={now} />
                </li>
              ))}
            </ul>
          ))}
      </div>
    </PageLayout>
  );
}
