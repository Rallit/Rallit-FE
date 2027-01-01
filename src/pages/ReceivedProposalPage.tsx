import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Navigate, useLocation, useNavigate, useParams } from "react-router";
import type { ReceivedProposal } from "@/apis/proposals.types";
import { Dialog } from "@/components/Dialog";
import { Header } from "@/components/Header";
import { MatchLoadError } from "@/components/home/MatchLoadError";
import { PageLayout } from "@/components/layout/PageLayout";
import { MatchDetailView } from "@/components/match-detail/MatchDetailView";
import { ReceivedProposalSheet } from "@/components/players/ReceivedProposalSheet";
import { getApplicationDetailPath } from "@/features/match-schedule/applicationDetail";
import { RECEIVED_PROPOSALS_PATH } from "@/features/players/proposal";
import { useReceivedProposalsContext } from "@/hooks/useReceivedProposals";

export default function ReceivedProposalPage() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const proposalId = Number(useParams().proposalId);
  const {
    status,
    findProposal,
    retry,
    processing,
    accept,
    reject,
    toast,
    clearToast,
    ended,
    showEnded,
    clearEnded,
  } = useReceivedProposalsContext();
  // 답하면 목록에서 바로 빠지므로, 화면이 바뀔 때까지 보여 줄 제안입니다.
  const [replying, setReplying] = useState<ReceivedProposal | null>(null);
  const mounted = useRef(false);

  const proposal = findProposal(proposalId) ?? replying;
  const missing = status === "success" && !proposal;

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      // 알림창을 닫지 않고 뒤로 가도 목록에서 다시 나오지 않게 합니다.
      clearEnded();
    };
  }, [clearEnded]);

  // 이미 끝난 제안으로 들어오면 알림창으로 이유를 알립니다.
  const showMissing = useEffectEvent(() => void showEnded(proposalId));
  useEffect(() => {
    if (missing) showMissing();
  }, [missing]);

  const goBack = () => {
    const historyIndex = (window.history.state as { idx?: number } | null)?.idx;
    if (historyIndex) void navigate(-1);
    else void navigate(RECEIVED_PROPOSALS_PATH, { replace: true });
  };

  const submitAccept = async () => {
    if (!proposal) return;
    setReplying(proposal);
    const result = await accept(proposalId);
    // 수락하는 동안 뒤로 갔으면 지금 보는 화면을 옮기지 않습니다.
    if (!mounted.current) return;
    if (result.status === "failed") setReplying(null);
    if (result.status !== "done") return;

    // 뒤로 가도 이미 수락한 제안으로 돌아오지 않게 합니다.
    void navigate(getApplicationDetailPath(result.value), { replace: true });
  };

  const submitReject = async () => {
    if (!proposal) return;
    setReplying(proposal);
    const result = await reject(proposal);
    // 거절하는 동안 뒤로 갔으면 지금 보는 화면을 옮기지 않습니다.
    if (!mounted.current) return;
    if (result.status === "failed") setReplying(null);
    if (result.status !== "done") return;

    // 거절을 되돌릴 수 있게 항상 목록으로 갑니다. 목록 기록은 겹치지 않게 합니다.
    const fromList = (state as { fromList?: boolean } | null)?.fromList;
    if (fromList) void navigate(-1);
    else void navigate(RECEIVED_PROPOSALS_PATH, { replace: true });
  };

  // 다른 제안의 결과가 늦게 와도 이 화면에는 나오지 않게 합니다.
  const endedDialog = ended?.proposalId === proposalId && (
    <Dialog
      variant="alert"
      open
      title={ended.title}
      description={ended.description}
      confirmLabel="확인"
      onConfirm={() => {
        clearEnded();
        goBack();
      }}
    />
  );

  if (!Number.isSafeInteger(proposalId) || proposalId <= 0) {
    return <Navigate to={RECEIVED_PROPOSALS_PATH} replace />;
  }

  if (!proposal) {
    return (
      <PageLayout
        header={<Header variant="subpage" title="매치 상세" onBack={goBack} />}
      >
        {status === "error" ? (
          <MatchLoadError
            message="받은 제안을 불러오지 못했어요."
            onRetry={retry}
          />
        ) : (
          <p role="status" className="sr-only">
            받은 제안을 불러오는 중이에요.
          </p>
        )}
        {endedDialog}
      </PageLayout>
    );
  }

  return (
    <>
      <MatchDetailView
        matchId={proposal.match.matchId}
        onBack={goBack}
        sheet={
          <ReceivedProposalSheet
            proposal={proposal}
            replyDisabled={
              processing || replying !== null || status === "loading"
            }
            onAccept={() => void submitAccept()}
            onReject={() => void submitReject()}
            toast={toast?.proposalId === proposalId ? toast.message : null}
            onToastDismiss={clearToast}
          />
        }
      />
      {endedDialog}
    </>
  );
}
